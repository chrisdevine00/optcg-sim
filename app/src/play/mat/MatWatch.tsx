/**
 * Watch the AI on the mat: its panel (watch/WatchPanel.tsx, the one that is otherwise in the rail) as a
 * drawer over the opponent's side, above the bar, so that Next move stays in reach and an on-screen
 * keyboard does not cover the note being written.
 */
import { useEffect, useRef, type CSSProperties } from 'react';
import { Icon } from '../../art/Icon.tsx';
import type { Layout } from '../board/layout.ts';
import './mat-watch.css';

const GAP = 6;

/** The drawer: over the opponent's side, at the right. */
export function drawerPlace({ mat }: Layout): CSSProperties {
  const { page, bar } = mat!;
  const width = Math.min(380, page.w - 16);
  return {
    left: page.x + page.w - width - 8,
    top: page.y + 8,
    width,
    height: bar.y - GAP - page.y - 8,
  };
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
        <Icon name="close" size={18} />
      </button>
    </div>
  );
}
