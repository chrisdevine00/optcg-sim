/**
 * Every printing of a card, to look at and to choose (owner, 2026-12-15): alternate arts, Specials,
 * promos and reprints. The one chosen is drawn in this deck, or wherever the card appears.
 */
import { manifest } from '@optcg/cards/browser';
import type { Artwork, Card } from '@optcg/cards';
import { firstArt, printingsOf, setDefaultArt, useArt, useDefaultArts } from '../art/index.ts';

const setNames = new Map(manifest.sets.map((s) => [s.code, s.name]));

/** "Alternate Art · The Dominance of God", "Tournament Pack Vol. 3 · Promotion". */
export function printingLabel(card: Card, a: Artwork): string {
  const what =
    a.label ??
    (a === card.artworks[0]
      ? 'Base printing'
      : /_r\d/.test(a.artworkId)
        ? 'Reprint'
        : 'Another printing');
  return `${what} · ${a.product === 'P' ? 'Promotion' : (setNames.get(a.product) ?? a.product)}`;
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
  onShow,
  deck,
}: {
  card: Card;
  shown: Artwork;
  onShow: (a: Artwork) => void;
  deck?: DeckArt | undefined;
}) {
  const list = printingsOf(card);
  const first = firstArt(card)!.artworkId;
  const mine = useDefaultArts()[card.id] ?? first;
  if (list.length < 2) return null;
  const inDeck = deck?.chosen ?? mine;
  return (
    <div className="printings">
      <div className="printings-use">
        {deck && (
          <button
            type="button"
            className="btn small primary"
            disabled={inDeck === shown.artworkId}
            onClick={() => deck.onChoose(shown.artworkId)}
          >
            {inDeck === shown.artworkId ? 'In this deck' : 'Use in this deck'}
          </button>
        )}
        <button
          type="button"
          className={`btn small${deck ? '' : ' primary'}`}
          disabled={mine === shown.artworkId}
          onClick={() => setDefaultArt(card.id, shown.artworkId === first ? null : shown.artworkId)}
        >
          {mine === shown.artworkId ? 'Used everywhere' : 'Use everywhere'}
        </button>
      </div>
      <div className="printings-list" role="group" aria-label={`${list.length} printings`}>
        {list.map((a) => (
          <button
            key={a.artworkId}
            type="button"
            className="printing"
            aria-pressed={a === shown}
            aria-label={printingLabel(card, a)}
            title={printingLabel(card, a)}
            onClick={() => onShow(a)}
          >
            <Scan art={a} />
            {(deck ? inDeck : mine) === a.artworkId && (
              <span className="printing-used" aria-hidden="true">
                ✓
              </span>
            )}
          </button>
        ))}
      </div>
    </div>
  );
}
