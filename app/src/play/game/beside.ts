/**
 * Places a bar or a prompt beside the card or zone it concerns, inside the board (owner,
 * 2026-12-09: every action and prompt appears on or beside what it is about).
 *
 * The first place that fits and covers no card the player may need to press is taken: above the
 * anchor, below it, to its right, to its left. Once shown, the box holds still (owner,
 * 2026-12-10): it keeps the side it took for as long as it is about the same thing, and only
 * follows its anchor when the anchor itself moves (the hand sliding up under a selected card).
 */
import { useLayoutEffect, useRef, useState, type RefObject } from 'react';

export interface Spot {
  left: number;
  top: number;
  /** Set when the box had to be made shorter to stay clear; its body scrolls. */
  maxH?: number;
}

/** Playmat mode's own way to find a place (mat/place.ts). Rectangles are on the page. */
export type FindSpot = (c: {
  w: number;
  h: number;
  board: DOMRect;
  at: DOMRect;
  /** Never covered. */
  hard: DOMRect[];
  /** Covered only when nothing else fits. */
  busy: DOMRect[];
  /** Every card: better left clear. */
  soft: DOMRect[];
  /** Whatever else is on the board and shown. */
  rects: (selector: string) => DOMRect[];
  bounds: { w: number; h: number };
  /** Where the box is, when it is still about the same thing. */
  keep: Spot | null;
  /** Cards may still be on their way (the hand slides, one is raised). */
  settling: boolean;
}) => Spot;

/** Cards the box must not cover: lit, selected, or laid out to be read and chosen from. */
const BUSY =
  '.bc.legal, .bc.selected, .bc.mull, .spread .bc, .bc[data-zone="hand"], .hand-veil, .spread-foot';
/** Kept clear when a full-height place allows it (the turn and phase words), never at the cost of
 *  a shorter box or a covered card. */
const SOFT = '.mid-turn';

/** Sent on the board when a placed box takes or changes its place. */
export const MOVED = 'beside-moved';

export function useBeside(
  ref: RefObject<HTMLElement | null>,
  board: HTMLElement | null,
  /** CSS selector of the anchor, inside the board. */
  anchor: string,
  /** What the box is about: a new subject may take a new side. */
  subject: string,
  /** Anything that changes the box's size (its buttons, its text). */
  sizeKey: string,
  bounds: { w: number; h: number },
  /** More that the box must never cover (a card's own bar, the attacker of its battle). */
  avoid = '',
  /** The box may be made shorter to stay clear (it has a body that scrolls). */
  shrinks = false,
  find?: FindSpot,
): Spot | null {
  const [pos, setPos] = useState<Spot | null>(null);
  const side = useRef<{ subject: string; i: number } | null>(null);
  const last = useRef<Spot | null>(null);
  useLayoutEffect(() => {
    let t0 = performance.now();
    let before = side.current?.subject === subject ? last.current : null;
    const place = () => {
      const el = ref.current;
      const at = board?.querySelector<HTMLElement>(anchor);
      if (!el || !at || !board) return;
      const o = board.getBoundingClientRect();
      const r = at.getBoundingClientRect();
      // The box's own height, without a limit this hook set earlier.
      const was = el.style.maxHeight;
      el.style.maxHeight = '';
      const w = el.offsetWidth;
      const h = el.offsetHeight;
      el.style.maxHeight = was;
      const cx = r.x - o.x + r.width / 2;
      const cy = r.y - o.y + r.height / 2;
      const clampX = (x: number) => Math.max(4, Math.min(x, bounds.w - w - 4));
      const clampY = (y: number) => Math.max(4, Math.min(y, bounds.h - h - 4));
      const spots: Spot[] = [
        { left: clampX(cx - w / 2), top: r.y - o.y - h - 6 },
        { left: clampX(cx - w / 2), top: r.y - o.y + r.height + 6 },
        { left: r.x - o.x + r.width + 8, top: clampY(cy - h / 2) },
        { left: r.x - o.x - w - 8, top: clampY(cy - h / 2) },
      ];
      // Then anywhere clear: the board's edges, nearest the anchor first.
      const near = (a: Spot, b: Spot) =>
        Math.hypot(a.left + w / 2 - cx, a.top + h / 2 - cy) -
        Math.hypot(b.left + w / 2 - cx, b.top + h / 2 - cy);
      const xs = [4, (bounds.w - w) / 2, bounds.w - w - 4];
      const far: Spot[] = [];
      for (const x of xs)
        for (const y of [4, (bounds.h - h) / 2, bounds.h - h - 4]) far.push({ left: x, top: y });
      spots.push(...far.sort(near));
      const fits = (p: Spot) =>
        p.top >= 4 && p.top + h <= bounds.h - 4 && p.left >= 4 && p.left + w <= bounds.w - 4;
      const rects = (sel: string) =>
        // (Bars and prompts are the board's siblings, in the same wrapper.)
        [...(board.parentElement ?? board).querySelectorAll<HTMLElement>(sel)]
          .filter((b) => b !== at && b !== el && !at.contains(b) && !el.contains(b))
          .map((b) => b.getBoundingClientRect())
          .filter((b) => b.width > 0 && b.height > 0);
      const over = (busy: DOMRect[], p: Spot, hh = h) =>
        busy.reduce((sum, b) => {
          const x = Math.min(p.left + w, b.x - o.x + b.width) - Math.max(p.left, b.x - o.x);
          const y = Math.min(p.top + hh, b.y - o.y + b.height) - Math.max(p.top, b.y - o.y);
          return sum + (x > 0 && y > 0 ? x * y : 0);
        }, 0);
      const hard = avoid ? rects(avoid) : [];
      // While the board settles (a card bar opens, the hand slides) a covered place is given up;
      // after that the box holds still, unless it would cover what it must never cover.
      const settling = performance.now() - t0 < 600;
      let i = side.current?.subject === subject ? side.current.i : -1;
      let pick: Spot | null = null;
      if (find) {
        // (Not a place it only had while the hand was still sliding in.)
        const keep = settling ? before : last.current;
        const [busy, soft] = [rects(BUSY), rects(`${SOFT}, .bc`)];
        pick = find({ w, h, board: o, at: r, hard, busy, soft, rects, bounds, keep, settling });
        // (Moved out of the way of a card that rises: it stays there, however the card swings.)
        before &&= pick;
        side.current = { subject, i: -1 };
      } else if (
        i >= 0 &&
        fits(spots[i]!) &&
        over(hard, spots[i]!) === 0 &&
        !(settling && over(rects(BUSY), spots[i]!) > 0)
      )
        pick = spots[i]!;
      else {
        const busy = [...rects(BUSY), ...hard];
        const soft = [...busy, ...rects(SOFT)];
        i = spots.findIndex((p) => fits(p) && over(soft, p) === 0);
        if (i < 0) i = spots.findIndex((p) => fits(p) && over(busy, p) === 0);
        if (i >= 0) pick = spots[i]!;
        else if (shrinks) {
          // Nowhere clear at full height: the tallest clear band at the top or the bottom edge.
          let best: Spot | null = null;
          for (const x of xs) {
            const inX = busy.filter((b) => b.x - o.x < x + w && b.x - o.x + b.width > x);
            const top = Math.min(bounds.h - 4, ...inX.map((b) => b.y - o.y)) - 6 - 4;
            const bottom = Math.max(4, ...inX.map((b) => b.y - o.y + b.height)) + 6;
            for (const c of [
              { left: x, top: 4, maxH: top },
              { left: x, top: bottom, maxH: bounds.h - 4 - bottom },
            ]) {
              if (c.maxH < 200 || over(busy, c, c.maxH) > 0) continue;
              if (
                !best ||
                c.maxH > best.maxH! + 1 ||
                (c.maxH > best.maxH! - 1 && near(c, best) < 0)
              )
                best = c;
            }
          }
          pick = best;
        }
        if (!pick) {
          // Still nowhere: the place that covers least.
          const ok = spots.filter(fits);
          pick =
            ok.sort((a, b) => over(busy, a) - over(busy, b))[0] ??
            ({ left: clampX(cx - w / 2), top: clampY(r.y - o.y + r.height + 6) } as Spot);
        }
        side.current = { subject, i };
      }
      const next: Spot = {
        left: Math.round(pick.left),
        top: Math.round(pick.top),
        ...(pick.maxH !== undefined ? { maxH: Math.floor(pick.maxH) } : {}),
      };
      const p = last.current;
      if (p && p.left === next.left && p.top === next.top && p.maxH === next.maxH) return;
      last.current = next;
      setPos(next);
      queueMicrotask(() => board.dispatchEvent(new Event(MOVED)));
    };
    t0 = performance.now();
    place();
    // The anchor may still be moving (the hand slides up when a card in it is selected): follow
    // it until it has settled, and again whenever a move on the board finishes.
    let raf = requestAnimationFrame(function tick() {
      place();
      if (performance.now() - t0 < 600) raf = requestAnimationFrame(tick);
    });
    // A card's bar opening or closing is a change on the board, not a transition.
    const seen = board ? new MutationObserver(place) : null;
    if (board) seen!.observe(board.parentElement ?? board, { childList: true });
    const later = () => requestAnimationFrame(place);
    board?.addEventListener(MOVED, later);
    board?.addEventListener('transitionend', place);
    board?.addEventListener('animationend', place);
    return () => {
      cancelAnimationFrame(raf);
      seen?.disconnect();
      board?.removeEventListener(MOVED, later);
      board?.removeEventListener('transitionend', place);
      board?.removeEventListener('animationend', place);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [anchor, subject, sizeKey, board, bounds.w, bounds.h, avoid, shrinks, find]);
  return pos;
}
