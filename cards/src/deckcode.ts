/**
 * Deck codes and links (design 2027-01-01): a whole deck in one line of text, with no server.
 *
 * - **Ours**, `OPD1.<letters>`: cards, format, name and chosen art. The `1` is the version; the last
 *   letter is always `E`, since chat apps drop a `-` or `_` from the end of a link, and four of the
 *   bytes check the others, so that a cut or changed code is refused whole.
 * - **Limitless**, `my.limitlesstcg.com/builder?i=2...`: cards only. What its "Copy Import Link" and
 *   "Open in Builder" write, read from its own script and tried in its builder on 2027-01-01.
 *
 * All of it is a stranger's text: sizes are checked before anything is read, nothing is fetched, and
 * nothing throws. Whether a card exists or a deck is legal is not known here.
 */
import { groupDeck } from './decklist.ts';

export interface CodedDeck {
  leader: string;
  main: string[];
  name: string;
  format: 'standard' | 'extra';
  allowPreview?: boolean;
  /** Card number → artwork id, for cards of the deck. */
  art: Record<string, string>;
}

/** The longest text that is read at all. A list of 50 cards, one to a line, is about 2,000. */
export const MAX_PASTE = 20_000;
/** More cards than any list someone means: the editor shows what is over 50. */
export const MAX_CARDS = 250;
export const MAX_NAME = 60;

const VERSION = 1;
const MAX_CODE = 2000;
const END = 'E';
const CARD = /^([A-Z]{1,4}\d{0,2})-(\d{3})$/;
/** What follows the card number in a printing's id: `_p1`, `_p2.jpg`, `_r1#2`. */
const ART = /^[!-~]{0,40}$/;

/** Control characters, marks with no width, and the ones that set the direction of text. */
const HIDDEN = /\p{Cc}|[\u200b\u200e\u200f\u202a-\u202e\u2060\u2066-\u2069\ufeff]/gu;

/** A name as it may be shown: one line, nothing invisible, nothing that turns the text around. */
export function cleanDeckName(name: string): string {
  const plain = name.replace(/\s+/g, ' ').replace(HIDDEN, '').replace(/ +/g, ' ').trim();
  return [...plain].slice(0, MAX_NAME).join('').trim();
}

// ---- ours ----------------------------------------------------------------------------------------

/** FNV-1a, 32 bits: any one changed byte changes it. */
function check(bytes: readonly number[]): number[] {
  let h = 0x811c9dc5;
  for (const b of bytes) h = Math.imul(h ^ b, 0x01000193);
  return [h >>> 24, (h >>> 16) & 255, (h >>> 8) & 255, h & 255];
}

const toText = (bytes: readonly number[]) =>
  btoa(String.fromCharCode(...bytes))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');

/**
 * Flags; the name; the product codes used; then the Leader and each card in three bytes (product,
 * copies and number); then the chosen art, by place in that list.
 */
export function encodeDeckCode(d: CodedDeck): string {
  const text = (s: string) => {
    const b = [...new TextEncoder().encode(s)];
    return [b.length, ...b];
  };
  // (Three bytes have room for 63 copies; a list with more is two entries.)
  const cards = [{ id: d.leader, count: 1 }];
  for (const { id, count } of groupDeck(d.main))
    for (let left = count; left > 0; left -= 50) cards.push({ id, count: Math.min(left, 50) });
  const parts = cards.map(({ id }) => id.split('-') as [string, string]);
  const products = [...new Set(parts.map(([p]) => p))];
  const art = cards.flatMap(({ id }, i) => {
    const a = d.art[id];
    if (!a?.startsWith(id) || !ART.test(a.slice(id.length))) return [];
    if (cards.findIndex((c) => c.id === id) !== i) return [];
    return [[i, ...text(a.slice(id.length))]];
  });
  const bytes = [
    (d.format === 'extra' ? 1 : 0) | (d.allowPreview ? 2 : 0),
    ...text(cleanDeckName(d.name)),
    products.length,
    ...products.flatMap(text),
    cards.length,
    ...cards.flatMap(({ count }, i) => {
      const [p, n] = parts[i]!;
      return [products.indexOf(p), (count << 2) | (Number(n) >> 8), Number(n) & 255];
    }),
    art.length,
    ...art.flat(),
  ];
  return `OPD${VERSION}.${toText([...bytes, ...check(bytes)])}${END}`;
}

export type Decoded = { ok: true; deck: CodedDeck } | { ok: false; why: 'damaged' | 'newer' };

export function decodeDeckCode(code: string): Decoded {
  const damaged: Decoded = { ok: false, why: 'damaged' };
  const m = /^OPD(\d{1,3})\.([\w-]*)$/.exec(code.slice(0, MAX_CODE + 1));
  if (!m) return damaged;
  if (Number(m[1]) > VERSION) return { ok: false, why: 'newer' };
  if (Number(m[1]) !== VERSION || code.length > MAX_CODE || !m[2]!.endsWith(END)) return damaged;
  const deck = read(m[2]!.slice(0, -1));
  return deck ? { ok: true, deck } : damaged;
}

function read(text: string): CodedDeck | null {
  let all: number[];
  try {
    all = [...atob(text.replace(/-/g, '+').replace(/_/g, '/'))].map((c) => c.charCodeAt(0));
  } catch {
    return null;
  }
  const bytes = all.slice(0, -4);
  // (The last letter has spare bits: a code is only good as we would have written it.)
  if (toText(all) !== text || check(bytes).join() !== all.slice(-4).join()) return null;

  let at = 0;
  let good = true;
  const byte = (): number => {
    const b = bytes[at++];
    if (b === undefined) good = false;
    return b ?? 0;
  };
  const word = (): string => {
    const n = byte();
    const part = bytes.slice(at, (at += n));
    if (part.length < n) good = false;
    return new TextDecoder().decode(new Uint8Array(part));
  };
  const many = <T>(one: () => T): T[] => {
    const out: T[] = [];
    for (let n = byte(); n > 0 && good; n--) out.push(one());
    return out;
  };

  const flags = byte();
  const name = cleanDeckName(word());
  const products = many(word);
  const cards = many(() => {
    const product = products[byte()] ?? '';
    const high = byte();
    const number = ((high & 3) << 8) | byte();
    return { id: `${product}-${String(number).padStart(3, '0')}`, count: high >> 2 };
  });
  const art: Record<string, string> = {};
  many(() => {
    const id = cards[byte()]?.id;
    const rest = word();
    if (id && ART.test(rest)) art[id] = id + rest;
    else good = false;
  });
  const [leader, ...rest] = cards;
  const total = rest.reduce((n, c) => n + c.count, 0);
  if (!good || at !== bytes.length || flags > 3 || !leader || total > MAX_CARDS) return null;
  if (cards.some((c) => !CARD.test(c.id) || c.count < 1)) return null;
  return {
    leader: leader.id,
    main: rest.flatMap((c) => Array<string>(c.count).fill(c.id)),
    name,
    format: flags & 1 ? 'extra' : 'standard',
    ...(flags & 2 ? { allowPreview: true } : {}),
    art,
  };
}

// ---- Limitless -----------------------------------------------------------------------------------

/** Their numerals, 0 to 61. (Theirs has a `Q` where the `W` should be: no count gets that far.) */
const DIGITS = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVQXYZ';

/** The deck in Limitless's builder. Each card: copies, two lengths, the number's two parts, a printing. */
export function limitlessLink(deck: { leader: string; main: readonly string[] }): string {
  const one = ({ id, count }: { id: string; count: number }) => {
    const [product, number] = id.split('-') as [string, string];
    return `${DIGITS[Math.min(count, 61)]}${product.length}${number.length}${product}${number}0`;
  };
  const cards = [{ id: deck.leader, count: 1 }, ...groupDeck(deck.main)].map(one).join('');
  return `https://my.limitlesstcg.com/builder?i=2${cards}`;
}

/** The list in a Limitless link's `i`, or null when it is cut or of a kind we do not know. */
function readLimitless(i: string): string | null {
  if (i[0] !== '2') return null;
  const lines: string[] = [];
  let total = 0;
  for (let at = 1; at < i.length;) {
    const [count, product, number] = [0, 1, 2].map((k) => DIGITS.indexOf(i[at + k] ?? '?'));
    const from = at + 3;
    at = from + product! + number! + 1;
    const id = `${i.slice(from, from + product!)}-${i.slice(from + product!, at - 1)}`;
    total += count!;
    if (count! < 1 || at > i.length || !CARD.test(id) || total > MAX_CARDS) return null;
    lines.push(`${count}x${id}`);
  }
  return lines.length ? lines.join('\n') : null;
}

// ---- whatever was pasted -------------------------------------------------------------------------

export type Paste =
  /** Our code: the deck in it. */
  | { kind: 'code'; deck: CodedDeck }
  /** A Limitless link, as a list. */
  | { kind: 'limitless'; list: string }
  /** Anything else is for the list's own parser; `list` when it had to be put on lines first. */
  | { kind: 'list'; list?: string }
  | { kind: 'problem'; why: 'damaged' | 'newer' | 'limitless' | 'page' | 'long' };

const NUMBER = '[A-Za-z]{1,4}\\d{0,2}-\\d{3}(?:_[A-Za-z]\\d{0,2})?';
/** "4xOP01-016" within a line. (Every repeat has an end: a stranger's text must not make this slow.) */
const ENTRY = new RegExp(`\\d{1,3}\\s{0,3}[xX]?\\s{0,3}${NUMBER}`, 'g');

/** "1xOP01-001 4xOP01-016": a list whose line breaks were lost on the way, put back on lines. */
function oneLine(words: string): string | null {
  if (words.includes('\n') || /[^\s,;]/.test(words.replace(ENTRY, ''))) return null;
  const entries = words.match(ENTRY) ?? [];
  return entries.length > 1 ? entries.join('\n') : null;
}

/** What a paste or a file is. A code or a link may have other words around it. */
export function readPaste(text: string): Paste {
  if (text.length > MAX_PASTE) return { kind: 'problem', why: 'long' };
  const ours = /(?<![\w.])OPD\d+\.[\w-]*/.exec(text);
  if (ours) {
    const r = decodeDeckCode(ours[0]);
    return r.ok ? { kind: 'code', deck: r.deck } : { kind: 'problem', why: r.why };
  }
  const builder = /\blimitlesstcg\.com\/builder\/?\?(?:[^\s#]*&)?i=([0-9A-Za-z]*)/.exec(text);
  if (builder) {
    const list = readLimitless(builder[1]!);
    return list ? { kind: 'limitless', list } : { kind: 'problem', why: 'limitless' };
  }
  const words = text.trim();
  if (words.startsWith('{')) return { kind: 'list' };
  const lines = oneLine(words);
  if (lines) return { kind: 'list', list: lines };
  const address = /(?:https?:\/\/|\bonepiece\.limitlesstcg\.com\/)\S+/g;
  if (address.test(words) && !new RegExp(NUMBER).test(words.replace(address, '')))
    return { kind: 'problem', why: 'page' };
  return { kind: 'list' };
}
