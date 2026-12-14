/**
 * A deck's playstyle tags (slice 15, D9): two at most, each with what it means on hover and focus.
 * Each tag has its own mark, an icon in its own color (follow-up slice F, owner 2026-12-14), so a
 * list of decks can be read by shape and color before the words. The word is always shown: the
 * mark is never the only way to tell.
 */
import type { Card } from '@optcg/cards';
import { playstyleTags, TAG_MEANING, type Tag } from './insight.ts';

/** Each tag's class (its color, in app.css) and icon (16 by 16, drawn with the text color). */
const MARK: Record<Tag, [string, string]> = {
  // Two chevrons: fast.
  Aggressive: ['aggressive', 'M3 3l5 5-5 5M9 3l5 5-5 5'],
  // A cost curve with its peak in the middle.
  Midrange: ['midrange', 'M3 13V9M8 13V4M13 13V9'],
  // A shield: it holds, then wins late.
  Control: ['control', 'M8 2l5 2v4c0 3-2.2 5-5 6-2.8-1-5-3-5-6V4z'],
  // Crosshairs.
  'Removal focused': [
    'removal',
    'M8 1v3.5M8 11.5V15M1 8h3.5M11.5 8H15M11 8a3 3 0 1 1-6 0a3 3 0 1 1 6 0',
  ],
  // Three cards side by side.
  'Wide board': ['wide', 'M1.5 5h3.5v6H1.5zM6.25 5h3.5v6h-3.5zM11 5h3.5v6H11z'],
  // A tall arrow up.
  'Big bodies': ['big', 'M8 14V2.5M3.5 7L8 2.5 12.5 7'],
};

export function DeckTags({
  main,
  lookup,
  deckId,
}: {
  main: readonly string[];
  lookup: (id: string) => Card | undefined;
  deckId?: string;
}) {
  const tags = playstyleTags(main, lookup, deckId);
  if (!tags.length) return null;
  return (
    <ul className="deck-tags" aria-label="Playstyle" data-testid="deck-tags">
      {tags.map((t) => (
        <li key={t} className={`deck-tag t-${MARK[t][0]}`} title={TAG_MEANING[t]}>
          <svg className="deck-tag-ic" viewBox="0 0 16 16" aria-hidden="true">
            <path d={MARK[t][1]} />
          </svg>
          {t}
        </li>
      ))}
    </ul>
  );
}
