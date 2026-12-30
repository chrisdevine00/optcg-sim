import { useEffect, useState, type SyntheticEvent } from 'react';
import type { Artwork, Card } from '@optcg/cards';
import { applyArtResult } from './batch.ts';
import { imageCandidates } from './sources.ts';
import { reportArtFailure, useArtStatus } from './status.ts';
import { useFaceMode, type FaceMode } from './faceMode.ts';
import { useChosenArtwork } from './artChoice.tsx';
import { foilOf } from './effects.ts';

const INITIALS: Record<string, string> = {
  Red: 'R',
  Green: 'G',
  Blue: 'B',
  Purple: 'P',
  Black: 'Bk',
  Yellow: 'Y',
};
const MINUS = '−';

/** Text with ASCII minus replaced by the true minus (visual-system §3.3). */
const num = (n: number) => String(n).replace('-', MINUS);

/**
 * One art source chain for an artwork: tries each candidate URL, then gives up so the caller draws text.
 * Keyed by artwork id and the retry epoch, so switching art or pressing Retry restarts the chain.
 * `load` defers the first request (the grid holds it while the user is scrolling fast). Results are
 * applied in batches (batch.ts), so a screen of scans arriving is a few renders, not one per scan.
 */
export function useArt(artwork: Artwork | undefined, load = true) {
  const { epoch } = useArtStatus();
  const candidates = imageCandidates(artwork);
  const key = `${artwork?.artworkId ?? ''}@${epoch}`;
  const [state, setState] = useState({ key, index: 0, loaded: false, started: load });
  const current =
    state.key === key ? state : { key, index: 0, loaded: false, started: load || state.started };
  const started = current.started || load;
  const src = started ? candidates[current.index] : undefined;
  return {
    src,
    loaded: current.loaded,
    /** True when sources existed but none loaded (the host failed), as opposed to "no image". */
    failed: candidates.length > 0 && current.index >= candidates.length,
    waiting: !started && candidates.length > 0,
    /**
     * The scan is shown once it is decoded, not once it is downloaded: shown undecoded, the
     * compositor decodes it as part of drawing the frame, and every later frame waits for that.
     */
    onLoad: (e: SyntheticEvent<HTMLImageElement>) => {
      const img = e.currentTarget;
      const show = () => {
        // A decode can settle after its image was replaced (another art, another source): that
        // result is about an element no longer on the page, and must not undo the new one's.
        if (!img.isConnected) return;
        applyArtResult(() => setState({ ...current, started: true, loaded: true }));
      };
      // A decode that is refused is not a failed image: the download succeeded, so show it.
      if (typeof img.decode === 'function') img.decode().then(show, show);
      else show();
    },
    onError: () =>
      applyArtResult(() => {
        if (current.index + 1 >= candidates.length) reportArtFailure();
        setState({ ...current, started: true, index: current.index + 1, loaded: false });
      }),
  };
}

const LEGAL_CHIP: Record<string, [string, string]> = {
  banned: ['⛔', 'Banned'],
  rotated: ['⟲', 'Rotated'],
};
const LEGAL_WORDS: Record<string, string> = {
  banned: 'banned in Standard',
  rotated: 'rotated out of Standard',
};

/**
 * Card face (docs/design/card-face-study.md §6). `full` (the default, the owner's choice in M11): the whole
 * scan, SAMPLE watermark included, laid over the frame once it loads. `window` (treatment C): the scan's clean
 * upper band as an art window with our own name footer and colour band. `text` (treatment B): name and type
 * lead, with a small art crop. Live stats sit on opaque plates in every mode. When no image loads, the same
 * frame shows the card as text, so nothing shifts when art arrives or fails. `tile` adds the browser's
 * extras (a type line and a Standard-legality chip); grids follow the setting like everywhere else (the
 * owner's word, 2026-11-28: full card art is the default through the whole app).
 */
export function CardFace({
  card,
  artwork: artworkProp,
  side,
  load = true,
  tile = false,
  plates: wanted = true,
  onShown,
  mode,
}: {
  card: Card;
  artwork?: Artwork | undefined;
  /** Whose card it is, in a game: that side's choice of art is drawn. */
  side?: string | undefined;
  load?: boolean;
  tile?: boolean;
  /**
   * False on the board, which draws live values on its own plates (board.md §2.3). 'text': only on a card
   * without its picture, which has them printed.
   */
  plates?: boolean | 'text';
  /**
   * For the one picture a page waits for, which is asked for ahead of the others: called once it is on
   * the card, or once the card shows as text for want of it.
   */
  onShown?: (() => void) | undefined;
  /** Overrides the "Card faces" setting. */
  mode?: FaceMode;
}) {
  const chosen = useChosenArtwork(card, side);
  const artwork = artworkProp ?? chosen;
  const setting = useFaceMode();
  const faces: FaceMode = mode ?? setting;
  const art = useArt(artwork, load);
  const focus = card.artFocus;
  const showText = !art.src && !art.waiting;
  const plates = wanted === 'text' ? showText : wanted;
  const settled = art.loaded || showText;
  useEffect(() => {
    if (settled) onShown?.();
  }, [settled, onShown]);
  const band =
    card.colors.length > 1
      ? `linear-gradient(90deg, ${card.colors.map((c, i) => `var(--band-${c.toLowerCase()}) ${(i * 100) / card.colors.length}% ${((i + 1) * 100) / card.colors.length}%`).join(', ')})`
      : `var(--band-${card.colors[0]?.toLowerCase() ?? 'black'})`;
  const legal = tile ? LEGAL_CHIP[card.legality.standard.status] : undefined;
  return (
    <span
      className={`face${tile ? ' face-tile' : ''}`}
      aria-hidden="true"
      data-art={showText ? 'text' : art.loaded ? 'image' : 'loading'}
      data-faces={faces}
      // Foil is drawn by the stylesheet, over a loaded scan only (styles/fx.css).
      data-foil={foilOf(card.rarity, artwork?.artworkId)}
    >
      <span className="face-art">
        {art.src && (
          <img
            key={art.src}
            src={art.src}
            alt=""
            width={600}
            height={838}
            loading={onShown ? 'eager' : 'lazy'}
            fetchPriority={onShown ? 'high' : undefined}
            decoding="async"
            draggable={false}
            onLoad={art.onLoad}
            onError={art.onError}
            style={
              focus && faces !== 'full' ? { objectPosition: `${focus.x}% ${focus.y}%` } : undefined
            }
          />
        )}
        {showText && (
          <span className="face-text">
            <span className="face-text-line face-text-kind">{card.category}</span>
            {!tile && card.types.length > 0 && (
              <span className="face-text-line">{card.types.join(' / ')}</span>
            )}
            {/* An excerpt fits only where no Counter plate sits on the window's lower edge. */}
            {card.counter === null && (
              <span
                className={`face-text-body${card.effectText || card.triggerText ? '' : ' face-text-none'}`}
              >
                {card.effectText ||
                  (card.triggerText ? `[Trigger] ${card.triggerText}` : 'No effect')}
              </span>
            )}
          </span>
        )}
      </span>
      {plates && card.cost !== null && <span className="plate plate-cost">{num(card.cost)}</span>}
      {plates && card.category === 'Leader' && card.life !== null && (
        <span className="plate plate-life">
          {card.life}
          <span className="plate-unit">Life</span>
        </span>
      )}
      {plates && card.power !== null && (
        <span className="plate plate-power">{num(card.power)}</span>
      )}
      {plates && card.counter !== null && (
        <span className="plate plate-counter">+{card.counter}</span>
      )}
      {legal && (
        <span className={`face-chip face-chip-${card.legality.standard.status}`} title={legal[1]}>
          {legal[0]}
          <span className="face-chip-word">{legal[1]}</span>
        </span>
      )}
      <span className="face-foot">
        <span className="face-name">{card.name.replace(/\.(?=\S)/g, '.\u200b')}</span>
        {(tile || faces === 'text') && card.types.length > 0 && (
          <span className="face-type">{card.types.join(' / ')}</span>
        )}
        <span className="face-band" style={{ background: band }}>
          <span className="face-band-ini">{card.colors.map((c) => INITIALS[c]).join(' ')}</span>
        </span>
      </span>
    </span>
  );
}

/** Accessible name for a card tile: everything the face shows, in words. */
export function cardLabel(card: Card, extra: string[] = []): string {
  const stats = [
    card.cost !== null ? `cost ${card.cost}` : null,
    card.life !== null ? `${card.life} Life` : null,
    card.power !== null ? `${num(card.power)} power` : null,
    card.counter !== null ? `counter +${card.counter}` : null,
  ].filter(Boolean);
  const legal = LEGAL_WORDS[card.legality.standard.status];
  return [
    `${card.name}, ${card.id}`,
    `${card.colors.join(' and ')} ${card.category}`,
    ...stats,
    ...(legal ? [legal] : []),
    ...extra,
  ].join(', ');
}
