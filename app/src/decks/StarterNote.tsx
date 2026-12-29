/** Whether a starter deck is Standard-legal, in a line, where the deck is chosen or previewed. */
import type { Card } from '@optcg/cards';
import { standardWords } from './legality.ts';
import type { StarterOption } from './starter.ts';

export default function StarterNote({
  deck,
  cards,
}: {
  deck: StarterOption;
  cards: ReadonlyMap<string, Card>;
}) {
  return (
    <p className="small" data-testid="starter-note">
      {standardWords(deck, cards)}
    </p>
  );
}
