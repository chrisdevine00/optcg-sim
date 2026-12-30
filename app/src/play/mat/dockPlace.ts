import type { Rect } from '../board/layout.ts';
import type { MatRects } from '../board/matLayout.ts';

const EDGE = 12;
/** (Any narrower and its words are a column of three.) */
const LEAST = 300;

/**
 * A card's details on the mat: over the opponent's side, at the end away from the card, and never over
 * the bar, whose answers may be needed next. A long text gets width before it gets a scroll. Clear of
 * Watch's open drawer.
 */
export function matDock(
  { page, bar, shape }: MatRects,
  card: DOMRect | null,
  { drawer = false, long = false }: { drawer?: boolean | undefined; long?: boolean } = {},
): Rect {
  const right = !drawer && !!card && card.x + card.width / 2 < page.x + page.w / 2;
  const theirs = !!card && card.y + card.height / 2 < bar.y;
  // (A card on that side stays in sight beside it.)
  const room = !theirs
    ? Infinity
    : right
      ? page.x + page.w - EDGE - (card.x + card.width) - 8
      : card.x - 8 - page.x - EDGE;
  const w = Math.min(
    Math.max(LEAST, Math.min(room, shape === 'wide' ? (long ? 512 : 352) : 400)),
    page.w - 2 * EDGE,
  );
  const y = page.y + EDGE;
  return {
    x: right ? page.x + page.w - w - EDGE : page.x + EDGE,
    y,
    w,
    h: bar.y - 6 - y,
  };
}
