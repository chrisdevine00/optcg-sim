/**
 * Deck codes and links: what we write can be read back whole, what Limitless writes can be read, and
 * nothing a stranger sends does more than be refused in words.
 */
import { readFileSync, readdirSync } from 'node:fs';
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import {
  cleanDeckName,
  decodeDeckCode,
  encodeDeckCode,
  limitlessLink,
  MAX_NAME,
  MAX_PASTE,
  readPaste,
  type CodedDeck,
} from '../src/deckcode.ts';
import { groupDeck, parseDeckText } from '../src/decklist.ts';
import type { Card, SetFile } from '../src/schema.ts';

const byId = new Map<string, Card>();
const dir = new URL('../data/sets/', import.meta.url);
for (const f of readdirSync(dir))
  for (const c of (JSON.parse(readFileSync(new URL(f, dir), 'utf8')) as SetFile).cards)
    byId.set(c.id, c);

const meta = JSON.parse(
  readFileSync(new URL('../../docs/research/meta-lists.json', import.meta.url), 'utf8'),
) as {
  archetypes: { lists: { leader: string; main: { id: string; count: number }[] }[] }[];
};
const lists = meta.archetypes.flatMap((a) =>
  a.lists.map((l) => ({
    leader: l.leader,
    main: l.main.flatMap((c) => Array.from({ length: c.count }, () => c.id)),
  })),
);
const deck = (p: Partial<CodedDeck> = {}): CodedDeck => ({
  ...lists[0]!,
  name: 'Friday Zoro',
  format: 'standard',
  art: {},
  ...p,
});
const back = (d: CodedDeck) => {
  const r = decodeDeckCode(encodeDeckCode(d));
  return r.ok ? r.deck : r.why;
};

describe('our own code', () => {
  it('carries every meta list there and back', () => {
    for (const l of lists) expect(back(deck(l))).toEqual(deck(l));
  });
  it('can name every card and every printing in the data', () => {
    for (const c of byId.values()) {
      const art = { [c.id]: c.artworks.at(-1)?.artworkId ?? c.id };
      const d = deck({ leader: lists[0]!.leader, main: [c.id], art });
      expect(back(d), c.id).toEqual(d);
    }
  });
  it('carries the name, the format, preview cards and the chosen art', () => {
    const l = lists[0]!;
    const d = deck({
      name: 'Zoro’s “best” 三刀流 🗡️',
      format: 'extra',
      allowPreview: true,
      art: { [l.leader]: `${l.leader}_p1`, [l.main[0]!]: l.main[0]! },
    });
    expect(back(d)).toEqual(d);
  });
  it('leaves out art of cards that are not in the deck', () => {
    expect(back(deck({ art: { 'OP01-001': 'OP01-001_p1' } }))).toEqual(deck());
  });
  it('is short enough for a chat message, and made of letters a link keeps', () => {
    const longest = Math.max(...lists.map((l) => encodeDeckCode(deck(l)).length));
    expect(longest).toBeLessThan(250);
    expect(encodeDeckCode(deck())).toMatch(/^OPD1\.[A-Za-z0-9_-]+[A-Za-z0-9]$/);
  });
  it('keeps a list that is over the limit, and one with no cards', () => {
    const many = deck({ main: Array.from({ length: 70 }, () => 'OP01-016') });
    expect(back(many)).toEqual(many);
    expect(back(deck({ main: [] }))).toEqual(deck({ main: [] }));
  });
});

describe('a code from a stranger', () => {
  const code = encodeDeckCode(deck());
  it('cut anywhere is damaged', () => {
    for (let n = 6; n < code.length; n++)
      expect(decodeDeckCode(code.slice(0, n)), `${n}`).toEqual({ ok: false, why: 'damaged' });
  });
  it('with any one character changed is damaged', () => {
    for (let i = 5; i < code.length; i++) {
      const c = code[i] === 'B' ? 'C' : 'B';
      const r = decodeDeckCode(code.slice(0, i) + c + code.slice(i + 1));
      expect(r, `${i}`).toEqual({ ok: false, why: 'damaged' });
    }
  });
  it('from a newer version says so', () => {
    expect(decodeDeckCode('OPD2.abcdef')).toEqual({ ok: false, why: 'newer' });
  });
  it('too long is refused without being read', () => {
    expect(decodeDeckCode(`OPD1.${'A'.repeat(5000)}`)).toEqual({ ok: false, why: 'damaged' });
  });
  it('random text never throws', () => {
    fc.assert(
      fc.property(fc.string({ unit: 'binary', maxLength: 300 }), (s) => {
        decodeDeckCode(`OPD1.${s}`);
        decodeDeckCode(s);
        readPaste(s);
        readPaste(`https://my.limitlesstcg.com/builder?i=2${s}`);
      }),
    );
  });
});

describe('names', () => {
  it('lose what cannot be seen and what turns text around, and stop at the limit', () => {
    expect(cleanDeckName('  a\u0000b\n\u202Ec  d ')).toBe('ab c d');
    expect([...cleanDeckName('🗡'.repeat(200))]).toHaveLength(MAX_NAME);
    expect(cleanDeckName('\u200B \u2066')).toBe('');
  });
});

describe('Limitless links', () => {
  // Opened in Limitless's builder by hand on 2027-01-01: Zoro, 4 Nami, 2 Zoro. Its own "Copy Import
  // Link" gave the same address back, without the https.
  const LINK = 'my.limitlesstcg.com/builder?i=2143OP010010443OP010160243OP010250';
  it('reads the one Limitless wrote, in words or not', () => {
    const list = '1xOP01-001\n4xOP01-016\n2xOP01-025';
    for (const t of [
      LINK,
      `https://${LINK}`,
      `try this: https://${LINK} !`,
      `https://${LINK}&game=OP`,
    ])
      expect(readPaste(t), t).toEqual({ kind: 'limitless', list });
  });
  it('writes the same address', () => {
    expect(
      limitlessLink({
        leader: 'OP01-001',
        main: [...Array(4).fill('OP01-016'), 'OP01-025', 'OP01-025'],
      }),
    ).toBe(`https://${LINK}`);
  });
  it('carries every meta list there and back', () => {
    for (const l of lists) {
      const want = [`1x${l.leader}`, ...groupDeck(l.main).map((g) => `${g.count}x${g.id}`)];
      expect(readPaste(limitlessLink(l))).toEqual({ kind: 'limitless', list: want.join('\n') });
    }
  });
  it('a cut one, another version and a page with no cards in its address each say what to do', () => {
    expect(readPaste(LINK.slice(0, -3))).toMatchObject({ kind: 'problem', why: 'limitless' });
    expect(readPaste('https://my.limitlesstcg.com/builder?i=3143OP01001')).toMatchObject({
      kind: 'problem',
      why: 'limitless',
    });
    expect(readPaste('https://onepiece.limitlesstcg.com/decks/list/2217')).toMatchObject({
      kind: 'problem',
      why: 'page',
    });
  });
});

describe('what was pasted', () => {
  it('our link, the bare code, and either one in a message', () => {
    const code = encodeDeckCode(deck());
    const site = 'https://chrisdevine00.github.io/optcg-sim/decks/import#d=';
    for (const t of [code, site + code, `my deck!\n${site}${code}\nsee you Friday`])
      expect(readPaste(t)).toEqual({ kind: 'code', deck: deck() });
  });
  it('a damaged or newer code is a problem, not a list', () => {
    expect(readPaste('OPD1.nope')).toMatchObject({ kind: 'problem', why: 'damaged' });
    expect(readPaste('OPD9.nope')).toMatchObject({ kind: 'problem', why: 'newer' });
  });
  it('another web address says that it cannot be read', () => {
    expect(readPaste('https://example.com/deck/12')).toMatchObject({
      kind: 'problem',
      why: 'page',
    });
  });
  it('a list is left as it is, also with an address in a comment or beside cards', () => {
    for (const t of [
      '1xOP01-001\n4xOP01-016',
      '# from https://example.com/a\n1xOP01-001',
      '',
      '{"main":[]}',
    ])
      expect(readPaste(t)).toEqual({ kind: 'list' });
  });
  it('a list whose line breaks were lost is put back on lines', () => {
    expect(readPaste('1xOP01-001 4xOP01-016 2xP-001')).toEqual({
      kind: 'list',
      list: '1xOP01-001\n4xOP01-016\n2xP-001',
    });
  });
  it('a long list on one line, and text made to be slow, are read at once', () => {
    const list = Array(40).fill('4  OP01-016');
    const start = performance.now();
    expect(readPaste(list.join(' '))).toEqual({ kind: 'list', list: list.join('\n') });
    for (const t of [
      `${list.join(' ')} Total`,
      `${'1xOP01-001_a1111111111'.repeat(600)}!`,
      `1${' '.repeat(19_000)}!`,
      `deck${' '.repeat(19_000)}!`,
      `${'1 '.repeat(9000)}!`,
      'limitlesstcg.com/builder?'.repeat(700),
      'https://'.repeat(2000),
    ]) {
      readPaste(t);
      parseDeckText(t, () => undefined);
    }
    expect(performance.now() - start).toBeLessThan(1000);
  });
  it('too much text is refused', () => {
    expect(readPaste('x'.repeat(MAX_PASTE + 1))).toMatchObject({ kind: 'problem', why: 'long' });
  });
});
