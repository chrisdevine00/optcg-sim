/**
 * The versions of a card, under it (owner, 2026-12-30): a press on one uses it, in this deck where a deck
 * is being built, and wherever the card appears otherwise. They wrap: a list that scrolls inside a window
 * that scrolls takes the swipe meant for the window.
 */
import { useState } from 'react';
import { manifest } from '@optcg/cards/browser';
import type { Artwork, Card } from '@optcg/cards';
import { firstArt, printingsOf, setDefaultArt, useArt, useDefaultArts } from '../art/index.ts';
import { forgetDeckArt } from '../decks/store.ts';

const setNames = new Map(manifest.sets.map((s) => [s.code, s.name]));

const isBase = (card: Card, a: Artwork) => a === card.artworks[0];
const kindOf = (card: Card, a: Artwork, base: string) =>
  a.label ?? (isBase(card, a) ? base : /_r\d/.test(a.artworkId) ? 'Reprint' : 'Another printing');

/** "Alternate Art · The Dominance of God", "Tournament Pack Vol. 3 · Promotion". */
export function printingLabel(card: Card, a: Artwork): string {
  return `${kindOf(card, a, 'Base printing')} · ${a.product === 'P' ? 'Promotion' : (setNames.get(a.product) ?? a.product)}`;
}

export interface DeckArt {
  /** The printing this deck draws now. */
  chosen: string | undefined;
  onChoose: (artworkId: string) => void;
}

/** The picture alone: a text face would be too small to read here, and the button's label names it. */
function Scan({ art: a }: { art: Artwork }) {
  const art = useArt(a);
  return (
    <span className="printing-scan">
      {art.src && (
        <img
          key={art.src}
          src={art.src}
          alt=""
          width={600}
          height={838}
          loading="lazy"
          decoding="async"
          onLoad={art.onLoad}
          onError={art.onError}
        />
      )}
    </span>
  );
}

export function Printings({
  card,
  shown,
  deck,
}: {
  card: Card;
  /** The one in use, which is the one drawn above. */
  shown: Artwork;
  deck?: DeckArt | undefined;
}) {
  const list = printingsOf(card);
  const first = firstArt(card)!.artworkId;
  const mine = useDefaultArts()[card.id] ?? first;
  const [everywhere, setEverywhere] = useState<string | null>(null);
  if (list.length < 2) return null;
  const everyDeck = (id: string) => setDefaultArt(card.id, id === first ? null : id);
  return (
    <div className="printings">
      <div className="printings-list" role="group" aria-label={`${list.length} versions`}>
        {list.map((a) => (
          <button
            key={a.artworkId}
            type="button"
            className="printing"
            aria-pressed={a === shown}
            aria-label={printingLabel(card, a)}
            title={printingLabel(card, a)}
            onClick={() => (deck ? deck.onChoose(a.artworkId) : everyDeck(a.artworkId))}
          >
            <Scan art={a} />
          </button>
        ))}
      </div>
      <p className="printings-name">
        <span aria-live="polite">{kindOf(card, shown, 'Standard art')}</span>
        {deck && mine !== shown.artworkId && (
          <button
            type="button"
            className="printings-all"
            onClick={() => {
              everyDeck(shown.artworkId);
              forgetDeckArt(card.id);
              setEverywhere(shown.artworkId);
            }}
          >
            Use in every deck
          </button>
        )}
        {deck && mine === shown.artworkId && everywhere === mine && (
          <span role="status">In every deck</span>
        )}
      </p>
    </div>
  );
}
