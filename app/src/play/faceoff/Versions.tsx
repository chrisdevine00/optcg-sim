/**
 * The printings of the Leader on the side being changed (owner, 2026-12-29): one press deals it in
 * that art. A deck of your own keeps the choice; a list of ours has nowhere to, so the Leader then
 * wears it wherever no deck says otherwise.
 */
import { useId } from 'react';
import type { Artwork, Card } from '@optcg/cards';
import { CardFace, firstArt, printingsOf, setDefaultArt } from '../../art/index.ts';
import { printingLabel } from '../../cards/Printings.tsx';
import { savedDeck, saveDeckArt } from '../../decks/store.ts';
import { SEALED, type DeckOption } from '../setup/decks.ts';

export function chooseVersion(deckId: string, card: Card, artworkId: string): void {
  if (savedDeck(deckId)) saveDeckArt(deckId, card.id, artworkId);
  else setDefaultArt(card.id, artworkId === firstArt(card)?.artworkId ? null : artworkId);
}

/** The row's place is held for a Leader with one printing, so the card stays put from deck to deck. */
export function Versions({
  deck,
  leader,
  shown,
}: {
  deck: DeckOption | undefined;
  leader: Card | undefined;
  shown: Artwork | undefined;
}) {
  const name = useId();
  // A sealed deck wears what its packs held.
  const list = deck && leader && deck.archetype !== SEALED ? printingsOf(leader) : [];
  if (!deck || !leader || list.length < 2) return <div className="fo-versions" />;
  return (
    <div className="fo-versions" role="radiogroup" aria-label={`Art of ${leader.name}`}>
      {list.map((a) => (
        <label key={a.artworkId} title={printingLabel(leader, a)}>
          <input
            type="radio"
            className="sr-only"
            name={name}
            value={a.artworkId}
            checked={a === shown}
            aria-label={printingLabel(leader, a)}
            onChange={() => chooseVersion(deck.id, leader, a.artworkId)}
          />
          <span className="fo-thumb" aria-hidden="true">
            <CardFace card={leader} artwork={a} plates={false} />
          </span>
        </label>
      ))}
    </div>
  );
}
