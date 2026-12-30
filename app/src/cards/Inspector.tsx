/**
 * A card's details (owner, 2026-12-30; docs/superpowers/specs/2026-12-30-deck-builder-and-card-details-design.md):
 * one window wherever a card is pressed on the site. The name, what can be done with the card here, its
 * numbers and its text; the card and its versions beside them.
 *
 * The window is the only thing that scrolls, from anywhere on it, and the name and Close stay in view.
 * A warning shows only when something is wrong with the card.
 */
import { useEffect, useRef, type KeyboardEvent, type ReactNode } from 'react';
import { automation, todayUtc, type Card } from '@optcg/cards';
import {
  artworkIn,
  IMAGE_SOURCES,
  retryArt,
  useArt,
  useChosenArtwork,
  useDefaultArts,
} from '../art/index.ts';
import { Icon } from '../art/Icon.tsx';
import { CardText, Numbers, printedNumbers } from './CardWords.tsx';
import { previewLabel } from './preview-label.ts';
import { Printings, type DeckArt } from './Printings.tsx';
import { SCRIPTED, SCRIPTED_ANY } from './scripts.ts';
import './details.css';

export function FullScan({
  card,
  art: artwork,
}: {
  card: Card;
  art: Card['artworks'][number] | undefined;
}) {
  const art = useArt(artwork);
  const host = new URL(IMAGE_SOURCES.optcgapi.base).host;
  return (
    <div className="scan" data-art={art.src ? (art.loaded ? 'image' : 'loading') : 'text'}>
      {art.src ? (
        <img
          key={art.src}
          src={art.src}
          alt={`Card scan of ${card.name}`}
          width={600}
          height={838}
          decoding="async"
          draggable={false}
          onLoad={art.onLoad}
          onError={art.onError}
        />
      ) : (
        <div className="scan-text">
          <p className="scan-text-name">{card.name}</p>
          {art.failed ? (
            <>
              <p role="status">Couldn't load the card image ({host} didn't respond).</p>
              <button type="button" className="btn small" onClick={retryArt}>
                Retry images
              </button>
            </>
          ) : (
            <p>This version has no image.</p>
          )}
        </div>
      )}
    </div>
  );
}

/** What is wrong with it, or nothing. */
export function cardWarnings(card: Card): string[] {
  const { status, reason, bannedWith } = card.legality.standard;
  const preview = previewLabel(card, todayUtc());
  return [
    preview,
    status === 'banned' ? `Banned${reason ? ` ${reason}` : ''}` : null,
    status === 'rotated' ? 'Rotated out of Standard' : null,
    bannedWith?.length ? `Can’t share a deck with ${bannedWith.join(', ')}` : null,
    SCRIPTED_ANY && automation(card, SCRIPTED) === 'not-automated'
      ? 'Effect not automated: in a game it plays for its numbers and keywords only'
      : null,
  ].filter((w): w is string => !!w);
}

/** "4 in this deck": what a card is to the deck being read. */
export const InDeck = ({ n, whose = 'this deck' }: { n: number; whose?: string }) => (
  <p>
    <b>{n}</b> in {whose}
  </p>
);

/** The window itself: a card's details, and a whole deck's (decks/DeckPreview.tsx). */
export function DetailsWindow({
  label,
  className = '',
  top,
  onPrev,
  onNext,
  steps = false,
  at,
  onClose,
  onKeyDown,
  children,
}: {
  /** The id of its heading. */
  label: string;
  className?: string;
  /** What scrolls back to the top when it changes. */
  top: string;
  steps?: boolean;
  onPrev?: (() => void) | undefined;
  onNext?: (() => void) | undefined;
  /** "Card 3 of 40", said and not shown. */
  at?: string | undefined;
  onClose: () => void;
  onKeyDown?: (e: KeyboardEvent) => void;
  children: (close: ReactNode) => ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const d = ref.current!;
    // No close() on cleanup: StrictMode's second run would fire `close` and unmount the window.
    if (!d.open) d.showModal();
    // Focus starts on Close (board.md §3.12), not on the first navigation button.
    // (Safari rings it after a tap too; under a finger there is nothing to show.)
    const touch = matchMedia('(pointer: coarse)').matches;
    closeBtn.current?.focus({
      preventScroll: true,
      ...(touch ? { focusVisible: false } : {}),
    } as FocusOptions);
  }, []);
  useEffect(() => {
    ref.current!.scrollTop = 0;
  }, [top]);
  const step = (
    label: string,
    icon: 'left' | 'right',
    go: (() => void) | undefined,
    key: string,
  ) => (
    <button
      type="button"
      className="cd-btn"
      aria-label={label}
      title={label}
      aria-keyshortcuts={key}
      // (Not `disabled`: at the last card the focus would be lost.)
      aria-disabled={go ? undefined : true}
      onClick={go}
    >
      <Icon name={icon} size={22} />
    </button>
  );
  return (
    <dialog
      ref={ref}
      className={`cd ${className}`}
      aria-labelledby={label}
      // A window opened from this one is inside it: its close is not this one's.
      onClose={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) ref.current!.close();
      }}
      onKeyDown={(e) => {
        // (Keys pressed in a window inside this one are that window's.)
        if ((e.target as Element).closest('dialog') !== ref.current) return;
        const go = e.key === 'PageDown' ? onNext : e.key === 'PageUp' ? onPrev : undefined;
        if (go) {
          e.preventDefault();
          e.stopPropagation();
          go();
        } else onKeyDown?.(e);
      }}
    >
      <div className="cd-in">
        {children(
          <div className="cd-nav">
            {steps && (
              <>
                {step('Previous', 'left', onPrev, 'PageUp')}
                {step('Next', 'right', onNext, 'PageDown')}
              </>
            )}
            <button
              ref={closeBtn}
              type="button"
              className="cd-btn"
              aria-label="Close"
              title="Close"
              onClick={() => ref.current!.close()}
            >
              <Icon name="close" size={24} />
            </button>
            {at && (
              <span className="sr-only" aria-live="polite">
                {at}
              </span>
            )}
          </div>,
        )}
      </div>
    </dialog>
  );
}

export interface InspectorProps {
  card: Card;
  /** Position in the current results, for "Card 3 of 40". */
  position?: { index: number; total: number } | undefined;
  onPrev?: (() => void) | undefined;
  onNext?: (() => void) | undefined;
  /** What the card is to the page it was opened from: "4 in this deck", or − 4 +. */
  slot?: ReactNode;
  /** The slot is something to press: on a phone it stays at the foot of the screen. */
  acts?: boolean;
  /** False where the version is not the player's to choose (a sealed pack). */
  versions?: boolean;
  /** In a deck of the player's own: the printing it draws, and how to change it. */
  deckArt?: DeckArt | undefined;
  onKeyDown?: (e: KeyboardEvent) => void;
  onClose: () => void;
}

export function Inspector({
  card,
  position,
  onPrev,
  onNext,
  slot,
  acts = false,
  versions = true,
  deckArt,
  onKeyDown,
  onClose,
}: InspectorProps) {
  const drawn = useChosenArtwork(card);
  useDefaultArts();
  const artwork = deckArt
    ? artworkIn(card, deckArt.chosen ? { [card.id]: deckArt.chosen } : {})
    : drawn;
  const warnings = cardWarnings(card);
  return (
    <DetailsWindow
      label="inspector-title"
      className={acts ? 'acts' : ''}
      top={card.id}
      steps={!!(onPrev || onNext)}
      onPrev={onPrev}
      onNext={onNext}
      at={position && `${card.name}, ${position.index + 1} of ${position.total}`}
      onClose={onClose}
      {...(onKeyDown ? { onKeyDown } : {})}
    >
      {(nav) => (
        <>
          <header className="cd-head">
            <h2 id="inspector-title" className="card-name">
              {card.name}
            </h2>
            {nav}
          </header>
          {card.types.length > 0 && <p className="cd-types">{card.types.join(' / ')}</p>}
          <div className="cd-art">
            <FullScan card={card} art={artwork} />
            {versions && artwork && <Printings card={card} shown={artwork} deck={deckArt} />}
          </div>
          {slot && <div className="cd-slot">{slot}</div>}
          <div className="cd-nums">
            <Numbers of={printedNumbers(card)} />
          </div>
          <section className="cd-text" aria-label="Card text">
            {warnings.map((w) => (
              <p key={w} className="cd-warn">
                {w}
              </p>
            ))}
            <div className="card-words">
              <CardText card={card} />
            </div>
            <p className="cd-id">{card.id}</p>
          </section>
        </>
      )}
    </DetailsWindow>
  );
}
