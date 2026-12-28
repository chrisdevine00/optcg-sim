/** What the mouse does to the card detail: loaded after the board (dockPointer.ts `loadMoves`). */
import type { Rect } from '../board/layout.ts';
import { between, EDGE, MIN, type Corner } from './dockSize.ts';

/**
 * The box after a corner was pulled. The corner across from it stays where it is, and the box stays in
 * the window.
 */
export function pulled(r: Rect, corner: Corner, dx: number, dy: number, page: Rect): Rect {
  const west = corner.endsWith('w');
  const north = corner.startsWith('n');
  const right = r.x + r.w;
  const foot = r.y + r.h;
  const w = between(
    MIN.w,
    west ? r.w - dx : r.w + dx,
    west ? right - page.x - EDGE : page.x + page.w - EDGE - r.x,
  );
  const h = between(
    MIN.h,
    north ? r.h - dy : r.h + dy,
    north ? foot - page.y - EDGE : page.y + page.h - EDGE - r.y,
  );
  return { x: west ? right - w : r.x, y: north ? foot - h : r.y, w, h };
}

/** Does it lie over a card that an effect asks for? */
export function dockCovers(picks: ReadonlyMap<string, unknown>): boolean {
  const r = document.querySelector('.dock')?.getBoundingClientRect();
  return (
    !!r &&
    [...picks.keys()].some((h) => {
      const c = document
        .querySelector(`.bc[data-handle="${CSS.escape(h)}"]`)
        ?.getBoundingClientRect();
      return !!c && c.left < r.right && r.left < c.right && c.top < r.bottom && r.top < c.bottom;
    })
  );
}

/** The wheel, over the card that is shown or over its passing detail, scrolls the detail's text. `away`: toDock. */
export function wheelDock(e: WheelEvent, shown: string, away: number) {
  const text = document.querySelector('.dock-scroll');
  if (!text || e.ctrlKey || Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
  const at = e.target as Element;
  const card = at.closest<HTMLElement>('.bc[data-handle]');
  // (One that stays scrolls by itself, and a dialog has the wheel for its own list.)
  if (
    card?.dataset.handle !== shown &&
    (text.closest('.pinned') || at.closest('[role="dialog"], dialog') || away > 0)
  )
    return;
  const was = text.scrollTop;
  text.scrollTop += e.deltaY * [1, 16, text.clientHeight][e.deltaMode]!;
  // At the end of the text the wheel is for what lies under the pointer.
  if (text.scrollTop !== was) e.preventDefault();
}
