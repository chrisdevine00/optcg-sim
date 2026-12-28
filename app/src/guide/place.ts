/**
 * Where the guide goes. It takes room from the window the way a status bar does (`Safe`), so the mat
 * lays itself out in the rest by its own rules: nothing here changes a size or a place on it. As much
 * room as the cards can spare, never less than the words need, and never so much that the mat gives up.
 */
import { computeMat, type Safe } from '../play/board/matLayout.ts';
import type { GuideShape, Placement } from './types.ts';

const SIDE = { min: 264, max: 340 };
const TOP = { min: 156, max: 216 };
const PHONE = { min: 84, want: 112, max: 168 };
const LINE = 44;

export function placeGuide(w: number, h: number, safe: Safe): Placement {
  const card = (s: Safe): number => computeMat(w, h, s)?.card.w ?? 0;
  const right = (n: number): Safe => ({ ...safe, right: safe.right + n });
  const top = (n: number): Safe => ({ ...safe, top: safe.top + n });
  const strip = (shape: GuideShape, n: number): Placement => ({
    shape,
    rect: { x: safe.left, y: safe.top, w: w - safe.left - safe.right, h: n },
    safe: top(n),
  });
  /** The most of `from`…`to` that leaves the cards as big as `from` does. */
  const spare = (inset: (n: number) => Safe, from: number, to: number): number => {
    const size = card(inset(from));
    let n = from;
    while (n + 4 <= to && card(inset(n + 4)) === size) n += 4;
    return n;
  };

  if (w > h) {
    // A window nearly square has more to give at the top than at the side.
    if (card(right(SIDE.min)) >= card(top(TOP.min))) {
      const n = spare(right, SIDE.min, SIDE.max);
      return {
        shape: 'side',
        rect: { x: w - safe.right - n, y: safe.top, w: n, h: h - safe.top - safe.bottom },
        safe: right(n),
      };
    }
    return strip('top', TOP.min);
  }
  if (w >= 600) return strip('top', spare(top, TOP.min, TOP.max));
  if (card(top(PHONE.want)) > 0) return strip('phone', spare(top, PHONE.want, PHONE.max));
  for (let n = PHONE.want - 4; n >= PHONE.min; n -= 4)
    if (card(top(n)) > 0) return strip('phone', n);
  let n = LINE;
  while (n > 24 && card(top(n)) === 0) n -= 2;
  return strip('line', n);
}
