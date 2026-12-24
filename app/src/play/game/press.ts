/** What tells a tap, a drag and a long press apart (board.md §3.12, §6.2), for whoever listens. */

/** A finger held still this long is a long press (the card's preview, or its full size on the mat), never a drag. */
export const LONG_PRESS = 450;
/** Movement before a press becomes a drag: a mouse or pen, and a finger. */
const DIST = 6;
const DIST_TOUCH = 8;
export const dragDist = (pointerType: string) => (pointerType === 'touch' ? DIST_TOUCH : DIST);
