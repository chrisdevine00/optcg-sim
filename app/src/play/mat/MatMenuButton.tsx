import type { Rect } from '../board/layout.ts';

/** The ≡ button in the mat's top-left corner. */
export function MatMenuButton({
  rect,
  open,
  onOpen,
}: {
  rect: Rect;
  open: boolean;
  onOpen: (button: HTMLElement) => void;
}) {
  return (
    <button
      type="button"
      // `mat-btn`: prompts and card bars keep off it, as they do off End turn and Rewind.
      className="iconbtn mat-btn mat-menu"
      style={{ left: rect.x, top: rect.y, width: rect.w, height: rect.h }}
      aria-label="Game menu"
      title="Game menu"
      aria-haspopup="menu"
      aria-expanded={open}
      onClick={(e) => onOpen(e.currentTarget)}
    >
      ≡
    </button>
  );
}
