/**
 * Where the guide goes. It takes room from the window the way a status bar does (`Safe`), so the mat
 * lays itself out in the rest by its own rules: nothing here changes a size or a place on it. As much
 * room as the cards can spare, never less than the words need, and never so much that the mat gives up.
 *
 * Upright, the mat runs the opponent's back row (their DON!! deck, DON!! and trash) off its top edge.
 * At the window's edge that reads as "it goes on"; under a guide it reads as covered. So the guide
 * stops a little higher than the edge the mat is given, and the whole row shows in between.
 */
import { computeMat, type Safe } from '../play/board/matLayout.ts';
import type { GuideShape, Placement } from './types.ts';

const SIDE = { min: 264, max: 340 };
const TOP = { min: 156, max: 216 };
const PHONE = { min: 84, want: 112, max: 168 };
const LINE = 44;
/** Between the guide and the opponent's back row. */
const CLEAR = 6;

export function placeGuide(w: number, h: number, safe: Safe): Placement {
  const card = (s: Safe): number => computeMat(w, h, s)?.card.w ?? 0;
  const right = (n: number): Safe => ({ ...safe, right: safe.right + n });
  const top = (n: number): Safe => ({ ...safe, top: safe.top + n });
  /** The mat's edge under a guide `n` high: low enough for the opponent's whole back row, if it can be. */
  const under = (n: number): Safe => {
    const inset = (gap: number) => top(n + gap);
    const shows = (gap: number): boolean => {
      const mat = computeMat(w, h, inset(gap));
      return !!mat && mat.opp.donDeck.y >= safe.top + n + CLEAR;
    };
    // The least that does it, so that the cards stay as big as they can. (Never more than a card.)
    let [less, gap] = [0, computeMat(w, h, top(n))?.card.h ?? 0];
    if (!shows(gap)) {
      while (gap > 0 && !computeMat(w, h, inset(gap))) gap -= 1;
      if (!shows(gap)) return top(n);
    }
    while (gap - less > 1) {
      const mid = Math.floor((less + gap) / 2);
      if (shows(mid)) gap = mid;
      else less = mid;
    }
    return inset(gap);
  };
  const strip = (shape: GuideShape, n: number, inset = top): Placement => ({
    shape,
    rect: { x: safe.left, y: safe.top, w: w - safe.left - safe.right, h: n },
    safe: inset(n),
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
  if (w >= 600) return strip('top', spare(under, TOP.min, TOP.max), under);
  // (A phone too low for the whole row shows it as a game does.)
  if (under(PHONE.want).top > top(PHONE.want).top)
    return strip('phone', spare(under, PHONE.want, PHONE.max), under);
  if (card(top(PHONE.want)) > 0) return strip('phone', spare(top, PHONE.want, PHONE.max));
  for (let n = PHONE.want - 4; n >= PHONE.min; n -= 4)
    if (card(top(n)) > 0) return strip('phone', n);
  let n = LINE;
  while (n > 24 && card(top(n)) === 0) n -= 2;
  return strip('line', n);
}
