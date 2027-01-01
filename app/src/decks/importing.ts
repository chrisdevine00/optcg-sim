/**
 * From what was pasted, or what a link carried, to a deck to look at (design 2027-01-01). A code or a
 * link becomes a plain list, so that there is one report and one way to fix a line; what came with it
 * (name, format, art) is kept beside the list.
 */
import { exportDeckText, type Card } from '@optcg/cards';
import { cleanDeckName, readPaste, type CodedDeck, type Paste } from '@optcg/cards/deckcode';
import { issuesOf } from './model.ts';
import type { SavedDeck } from './store.ts';

/** What the import window holds: kept when it is closed without saving. */
export interface Draft {
  text: string;
  with?: Partial<Pick<CodedDeck, 'name' | 'format' | 'allowPreview' | 'art'>>;
  /** Where the list came from, when it was not a list. */
  from?: 'code' | 'limitless';
}
export const EMPTY: Draft = { text: '' };

type Why = (Paste & { kind: 'problem' })['why'];
const WORDS: Record<Why, string> = {
  damaged: 'This deck code is damaged. Copy it again.',
  newer: 'This deck code is from a newer version of the app. Reload the app, then try again.',
  limitless:
    'This Limitless link is cut short or of a new kind. In Limitless, press Share, then Copy Import Link.',
  page: 'This address has no cards in it that the app can read. Copy the list instead. On a Limitless deck, press Copy to Sim.',
  long: 'That is too much text for a deck list.',
};

/** The same list with something changed in it, rather than another list: most of it is still there. */
function edited(was: string, text: string): boolean {
  const most = Math.min(was.length, text.length);
  let head = 0;
  while (head < most && was[head] === text[head]) head++;
  let tail = 0;
  while (tail < most - head && was.at(-1 - tail) === text.at(-1 - tail)) tail++;
  return head + tail > was.length / 2;
}

export interface Taken {
  draft: Draft;
  problem?: string;
  /** With a problem: it is about what was offered, and the deck from before is still there. */
  kept?: boolean;
  /** This is another deck than before, and has its own name. */
  fresh: boolean;
}

/** A paste, a file or a link, read. */
export function take(text: string, before: Draft = EMPTY): Taken {
  const p = readPaste(text);
  if (p.kind === 'problem') {
    const problem = WORDS[p.why];
    return p.why === 'long'
      ? { draft: before, problem, kept: true, fresh: false }
      : { draft: { text }, problem, fresh: true };
  }
  if (p.kind === 'limitless') return { draft: { text: p.list, from: 'limitless' }, fresh: true };
  if (p.kind === 'code') {
    const { name, format, allowPreview, art } = p.deck;
    return {
      draft: {
        text: exportDeckText(p.deck, 'compact'),
        with: { name, format, allowPreview, art },
        from: 'code',
      },
      fresh: true,
    };
  }
  const list = p.list ?? text;
  // The player works on the list they have: what came with it stays.
  const same = !list.trimStart().startsWith('{') && edited(before.text, list) && !!list.trim();
  return { draft: { ...(same ? before : {}), text: list }, fresh: !same };
}

/** The name in this app's JSON. */
export function jsonName(text: string): string {
  if (!text.trimStart().startsWith('{')) return '';
  try {
    const { name } = JSON.parse(text) as { name?: unknown };
    return typeof name === 'string' ? cleanDeckName(name) : '';
  } catch {
    return '';
  }
}

type Cards = ReadonlyMap<string, Card>;

/** Art that the cards here really have; anything else shows the usual picture. */
export function knownArt(art: Record<string, string> | undefined, cards: Cards) {
  return Object.fromEntries(
    Object.entries(art ?? {}).filter(([id, a]) =>
      cards.get(id)?.artworks.some((x) => x.artworkId === a),
    ),
  );
}

/** A list does not say its format: Standard, but for one with cards that have rotated out of it. */
export function formatOf(
  deck: { leader: string | null; main: string[] },
  cards: Cards,
): SavedDeck['format'] {
  const d = { ...deck, format: 'standard' } as SavedDeck;
  return issuesOf(d, (id) => cards.get(id)).some((i) => i.code === 'rotated')
    ? 'extra'
    : 'standard';
}
