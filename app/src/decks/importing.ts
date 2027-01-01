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

/** A paste, a file or a link, read. With a problem, the text stays as it was. */
export function take(text: string, before: Draft = EMPTY): { draft: Draft; problem?: string } {
  const p = readPaste(text);
  if (p.kind === 'problem')
    return { draft: { text: p.why === 'long' ? before.text : text }, problem: WORDS[p.why] };
  if (p.kind === 'limitless') return { draft: { text: p.list, from: 'limitless' } };
  if (p.kind === 'code') {
    const { name, format, allowPreview, art } = p.deck;
    return {
      draft: {
        text: exportDeckText(p.deck, 'compact'),
        with: { name, format, allowPreview, art },
        from: 'code',
      },
    };
  }
  // The player works on the list they have: what came with it stays, until the box is empty.
  return { draft: { ...(text.trim() ? before : {}), text: p.list ?? text } };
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
