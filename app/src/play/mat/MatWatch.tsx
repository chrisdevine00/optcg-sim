/**
 * Watch the AI on the mat: its panel (watch/WatchPanel.tsx, the one that is otherwise in the rail) as a
 * drawer over the opponent's side, above the plate, so that Next move stays in reach and an on-screen
 * keyboard does not cover the note being written.
 */
import { useEffect, useRef, type CSSProperties } from 'react';
import type { WatchOnMat } from '../../watch/playback.ts';
import type { Layout, Rect } from '../board/layout.ts';
import type { FloatAt } from '../rail/Decision.tsx';
import { resultSpot } from './place.ts';
import './mat-watch.css';

const GAP = 6;
const TOUCH = 44;

/** The drawer: at the right, over Next move. */
export function drawerPlace({ mat }: Layout): CSSProperties {
  const { hold, plate } = mat!;
  const width = 380;
  return {
    left: hold.x + hold.w - width,
    top: hold.y,
    width,
    height: plate.y - GAP - hold.y,
  };
}

/** Its button: beside the turn upright; sideways over the last move, left of the Character area. */
export function reasonsPlace({ mat, midCentre, opp }: Layout): Rect {
  const { plate } = mat!;
  const beside = midCentre.x - GAP - plate.x;
  return mat!.last.y > plate.y
    ? { x: plate.x, y: plate.y + (plate.h - TOUCH) / 2, w: beside, h: TOUCH }
    : { x: plate.x, y: plate.y - GAP - TOUCH, w: opp.charArea!.x - GAP - plate.x, h: TOUCH };
}

/** The drawer's title row, and the ways to close it. */
export function DrawerHead({
  open,
  over,
  busy,
  closeCard,
  onClose,
}: {
  open: boolean;
  /** The game has ended. */
  over: boolean;
  /** A dialog is open, and has the keys and the taps. */
  busy: boolean;
  /** Closes the card shown over the drawer, if there is one: Escape closes that first. */
  closeCard: (() => void) | null;
  onClose: () => void;
}) {
  const ref = useRef<HTMLButtonElement>(null);
  const close = useRef(onClose);
  const card = useRef(closeCard);
  useEffect(() => {
    close.current = onClose;
    card.current = closeCard;
  });
  // Only as the user opens it: the mat can also come back with the drawer still open.
  const wasOpen = useRef(open);
  useEffect(() => {
    if (open && !wasOpen.current) ref.current?.focus();
    wasOpen.current = open;
  }, [open]);
  // The result is in the middle of the mat, unless a note is being written.
  const was = useRef(over);
  useEffect(() => {
    if (over && !was.current && !document.activeElement?.closest('.mat-drawer textarea'))
      close.current();
    was.current = over;
  }, [over]);
  useEffect(() => {
    if (!open || busy) return;
    const key = (e: KeyboardEvent) => {
      // (A card's preview has its own Escape.)
      if (e.key !== 'Escape' || (e.target as Element | null)?.closest?.('.dock')) return;
      e.preventDefault();
      e.stopPropagation();
      (card.current ?? close.current)();
    };
    // A tap on the mat only closes it. (A key's click has no `detail`.)
    const tap = (e: MouseEvent) => {
      if (!e.detail || !(e.target as Element | null)?.closest?.('.board')) return;
      e.preventDefault();
      e.stopPropagation();
      close.current();
    };
    window.addEventListener('keydown', key, true);
    window.addEventListener('click', tap, true);
    return () => {
      window.removeEventListener('keydown', key, true);
      window.removeEventListener('click', tap, true);
    };
  }, [open, busy]);
  return (
    <div className="mat-drawer-head">
      <h2>Reasons and notes</h2>
      <button
        ref={ref}
        type="button"
        className="iconbtn"
        aria-label="Close the reasons (Escape)"
        onClick={onClose}
      >
        ✕
      </button>
    </div>
  );
}

/** The end of a watched game: the panel's own ways on, and Home. */
export const watchResult = (watch: WatchOnMat, onHome: () => void): Partial<FloatAt> => ({
  find: resultSpot,
  away: (
    <span className="row">
      <button type="button" className="btn" onClick={watch.onChange}>
        Change decks
      </button>
      <button type="button" className="btn" id="home-btn" onClick={onHome}>
        Home
      </button>
    </span>
  ),
  foot: {
    secondary: { label: 'New game, new seed', onClick: watch.onNewSeed, id: 'newgame-btn' },
    primary: {
      label: 'Watch it again',
      key: 'Enter',
      onClick: watch.onAgain,
      id: 'rematch-btn',
      autoFocus: true,
    },
  },
});
