/**
 * The card preview during a tall decision (owner, 2026-12-05: "I couldn't seem to see the card
 * details until I performed an action with the card"). When every clear place on the board is
 * taken, a hover preview used to stay closed; it now opens over cards the decision is not about.
 */
import { describe, expect, it } from 'vitest';
import { computeLayout, placeDock, type Rect } from '../src/play/board/layout.ts';

const hits = (a: Rect, b: Rect) =>
  a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

describe('placeDock', () => {
  const L = computeLayout(1280, 720);
  /** A board with a card everywhere: nothing is clear. */
  const full: Rect[] = [{ x: 0, y: 0, w: L.boardW, h: L.H }];

  it('outside a tall decision an occupied board sends the preview home, over the log', () => {
    expect(placeDock(L, full, false)).toEqual(L.dock);
  });

  it('a clear board in a tall decision: the first clear place, as before', () => {
    const r = placeDock(L, [], true)!;
    expect(r.x).toBe(L.dockAlt.x);
    expect(r.y).toBe(L.dockAlt.y);
  });

  it('tall and nothing clear, with nothing it may not cover named: closed (hover) or top-left (kept)', () => {
    expect(placeDock(L, full, true)).toBeNull();
    expect(placeDock(L, full, true, true)).toEqual(L.dockAlt);
  });

  it('tall and nothing clear: it opens anyway, and never over what it must not cover', () => {
    // The card it shows (bottom centre), the battle's two cards and the bar.
    const must: Rect[] = [
      { x: 300, y: 600, w: 90, h: 120 },
      { x: 440, y: 190, w: 90, h: 120 },
      { x: 440, y: 450, w: 90, h: 120 },
      { x: 270, y: 270, w: 420, h: 84 },
    ];
    const r = placeDock(L, [...must, ...full], true, false, must)!;
    expect(r).not.toBeNull();
    for (const m of must) expect(hits(r, m), JSON.stringify({ r, m })).toBe(false);
    // Inside the board, at no less than 80% of its size.
    expect(r.x).toBeGreaterThanOrEqual(0);
    expect(r.x + r.w).toBeLessThanOrEqual(L.boardW);
    expect(r.y + r.h).toBeLessThanOrEqual(L.H);
    expect(r.w).toBeGreaterThanOrEqual(Math.round(L.dock.w * 0.8));
  });

  it('with no room even for that, it still opens, top-left', () => {
    expect(placeDock(L, full, true, false, full)).toEqual(L.dockAlt);
  });
});
