/** A deck's playstyle tags (slice 15, D9): two at most, each with what it means on hover and focus. */
import type { Card } from '@optcg/cards';
import { playstyleTags, TAG_MEANING } from './insight.ts';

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
        <li key={t} className="deck-tag" title={TAG_MEANING[t]}>
          {t}
        </li>
      ))}
    </ul>
  );
}
