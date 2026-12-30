/**
 * The printings of the Leader on the side being changed (owner, 2026-12-29): one press deals it in
 * that art. On your side a deck of your own keeps the choice; a list of ours has nowhere to, so the
 * Leader then wears it wherever no deck says otherwise. The opponent's side keeps its own, by deck,
 * and changes nothing of yours (owner, 2026-12-30).
 */
import { useId } from 'react';
import type { Artwork, Card } from '@optcg/cards';
import { CardFace, firstArt, printingsOf, setDefaultArt } from '../../art/index.ts';
import { printingLabel } from '../../cards/Printings.tsx';
import { savedDeck, saveDeckArt } from '../../decks/store.ts';
import { pickTheirArt, theirPick } from '../../decks/theirArt.ts';
import { SEALED, type DeckOption } from '../setup/decks.ts';

/** One side of the face-off as it is drawn. */
export interface Worn {
  deckId: string;
  leader: Card;
  art: Artwork | undefined;
}

export function chooseVersion(
  seat: 'mine' | 'theirs',
  deckId: string,
  card: Card,
  artworkId: string,
  /** The opponent's side: with the same Leader it keeps the version it has. */
  theirs?: Worn,
): void {
  if (seat === 'theirs') return pickTheirArt(deckId, artworkId);
  if (theirs?.art && theirs.leader.id === card.id && !theirPick(theirs.deckId))
    pickTheirArt(theirs.deckId, theirs.art.artworkId);
  if (savedDeck(deckId)) saveDeckArt(deckId, card.id, artworkId);
  else setDefaultArt(card.id, artworkId === firstArt(card)?.artworkId ? null : artworkId);
}

/** The row's place is held for a Leader with one printing, so the card stays put from deck to deck. */
export function Versions({
  seat,
  deck,
  leader,
  shown,
  theirs,
}: {
  seat: 'mine' | 'theirs';
  deck: DeckOption | undefined;
  leader: Card | undefined;
  shown: Artwork | undefined;
  theirs: Worn | undefined;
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
            onChange={() => chooseVersion(seat, deck.id, leader, a.artworkId, theirs)}
          />
          <span className="fo-thumb" aria-hidden="true">
            <CardFace card={leader} artwork={a} plates={false} />
          </span>
        </label>
      ))}
    </div>
  );
}
