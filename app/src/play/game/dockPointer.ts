/** Where the mouse is from the card detail that is shown, which itself takes no pointer (Dock.tsx). */

/**
 * What the mouse does to it (dockMoves.ts) comes once a game is on the screen: the first board does not
 * wait for it. Until it is here, or when it does not load, the detail is there to look at.
 */
export let moves: typeof import('./dockMoves.ts') | undefined;
export async function loadMoves() {
  try {
    moves ??= await import('./dockMoves.ts');
  } catch {
    // The next card that is shown tries again.
  }
}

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
