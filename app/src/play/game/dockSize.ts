/**
 * The size a player gives the card detail by pulling a corner (owner, 2026-12-27). The corner across
 * from the one that is pulled stays where it is, and the box stays in the window.
 */
import type { Rect } from '../board/layout.ts';

export const CORNERS = ['nw', 'ne', 'sw', 'se'] as const;
export type Corner = (typeof CORNERS)[number];

const MIN = { w: 240, h: 160 };
const EDGE = 4;
const RATIO = 88 / 63;
/** The title bar and the space round the scan. */
const CHROME = 56;
const between = (lo: number, x: number, hi: number) => Math.round(Math.max(lo, Math.min(x, hi)));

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

const KEY = 'optcg.detail.v1';
/** The size kept in this browser, or null: the usual one. */
export function savedSize(): { w: number; h: number } | null {
  try {
    const s = JSON.parse(window.localStorage.getItem(KEY)!);
    return s.w > 0 && s.h > 0 ? { w: s.w, h: s.h } : null;
  } catch {
    return null;
  }
}
export function saveSize(s: { w: number; h: number } | null) {
  try {
    if (s) window.localStorage.setItem(KEY, JSON.stringify(s));
    else window.localStorage.removeItem(KEY);
  } catch {
    // Storage blocked: it lasts for this page only.
  }
}

/** A box of that size at the end of the window its usual `place` is at, at most `maxH` high. */
export function placed(
  size: { w: number; h: number },
  place: Rect,
  page: Rect,
  maxH = place.h,
): Rect {
  const w = between(MIN.w, size.w, page.w - 2 * EDGE);
  const h = between(0, size.h, Math.min(maxH, page.h - 2 * EDGE));
  const right = place.x + place.w / 2 > page.x + page.w / 2;
  return {
    x: between(page.x + EDGE, right ? place.x + place.w - w : place.x, page.x + page.w - EDGE - w),
    y: between(page.y + EDGE, place.y, page.y + page.h - EDGE - h),
    w,
    h,
  };
}

/** How a box of that size is laid out: the words beside the scan, under it, or as usual. */
export function fill({ w, h }: Rect): { look: 'beside' | 'below' | ''; art: number } {
  const art = (most: number, high: number) =>
    between(110, Math.min(most, ((h - CHROME) * high) / RATIO), 600);
  if (w >= 520) return { look: 'beside', art: art(w * 0.45, 1) };
  if (h > w * 1.2) return { look: 'below', art: art(w - 26, 0.62) };
  return { look: '', art: art(w * 0.4, 1) };
}
