/** What tells a tap, a drag and a long press apart (board.md §3.12, §6.2), for whoever listens. */

/** A finger held still this long is a long press (the card's preview, or its full size on the mat), never a drag. */
export const LONG_PRESS = 450;
/** Movement before a press becomes a drag: a mouse or pen, and a finger. */
const DIST = 6;
const DIST_TOUCH = 8;
export const dragDist = (pointerType: string) => (pointerType === 'touch' ? DIST_TOUCH : DIST);

/**
 * A busy page hears of a finger late, and the long press's timer may have rung by then. What the
 * finger did is told by the events' own times. Lifted (or moved) before the long press was up:
 */
export const inTime = (e: Event, t0: number) => e.timeStamp - t0 <= LONG_PRESS;
/** It moved far enough to be a drag before the long press was up (one event may stand for many). */
export const dragged = (e: PointerEvent, from: { x: number; y: number; t: number }) =>
  [...(e.getCoalescedEvents?.() ?? []), e].some(
    (m) =>
      inTime(m, from.t) &&
      Math.hypot(m.clientX - from.x, m.clientY - from.y) >= dragDist(e.pointerType),
  );
