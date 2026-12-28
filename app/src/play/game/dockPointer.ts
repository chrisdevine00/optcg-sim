/** What the mouse does to the card detail that is shown, which itself takes no pointer (Dock.tsx). */

/** How far outside its box a passing detail's corners can still be pressed (play.css). */
const REACH = 14;

/** How far the pointer is from the detail: 0 on it, or on a corner of it. */
export function toDock(e: { clientX: number; clientY: number }): number {
  const r = document.querySelector('.dock')?.getBoundingClientRect();
  if (!r) return Infinity;
  const out = (at: number, from: number, to: number) => Math.max(from - at, at - to, 0);
  return Math.hypot(
    out(e.clientX, r.left - REACH, r.right + REACH),
    out(e.clientY, r.top - REACH, r.bottom + REACH),
  );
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

/** The wheel, over the card that is shown or over its passing detail, scrolls the detail's text. */
export function wheelDock(e: WheelEvent, shown: string) {
  const text = document.querySelector('.dock-scroll');
  if (!text || e.ctrlKey || Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
  const at = e.target as Element;
  const card = at.closest<HTMLElement>('.bc[data-handle]');
  // (One that stays scrolls by itself, and a dialog has the wheel for its own list.)
  if (
    card?.dataset.handle !== shown &&
    (text.closest('.pinned') || at.closest('[role="dialog"], dialog') || toDock(e) > 0)
  )
    return;
  const was = text.scrollTop;
  text.scrollTop += e.deltaY * [1, 16, text.clientHeight][e.deltaMode]!;
  // At the end of the text the wheel is for what lies under the pointer.
  if (text.scrollTop !== was) e.preventDefault();
}
