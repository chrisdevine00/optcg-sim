/**
 * The card preview's place (owner, 2026-12-09; D2): one place, in the rail, so it never covers a
 * card or a zone of the board. It sits under the rail notice, over the log, and stops above the
 * coach's strip and a short decision panel; a tall panel's buttons are below it.
 */
import { describe, expect, it } from 'vitest';
import { computeLayout } from '../src/play/board/layout.ts';

const SIZES: [number, number][] = [
  [1280, 720],
  [1366, 768],
  [1440, 900],
  [1920, 1080],
  [2560, 1440],
];

describe("the card preview's place", () => {
  it.each(SIZES)('%i×%i: inside the rail, under its notice', (W, H) => {
    const L = computeLayout(W, H);
    const r = L.dock;
    expect(r.x).toBeGreaterThanOrEqual(L.boardW);
    expect(r.x + r.w).toBeLessThanOrEqual(W);
    expect(r.y).toBeGreaterThanOrEqual(L.rail.head + L.rail.notice);
    expect(r.h).toBeGreaterThanOrEqual(240);
  });

  it.each(SIZES)('%i×%i: a short decision and the coach strip stay clear of it', (W, H) => {
    const L = computeLayout(W, H);
    expect(L.dock.y + L.dock.h).toBeLessThanOrEqual(L.rail.decision.top - 48);
  });

  it.each(SIZES)('%i×%i: a tall decision keeps its buttons clear', (W, H) => {
    const L = computeLayout(W, H);
    const t = L.rail.tall;
    expect(L.dock.y + L.dock.h).toBeLessThanOrEqual(t.top + t.parts[0] + t.parts[1]);
  });

  it('a tablet in portrait: the preview is in the log column of the rail below the board', () => {
    const L = computeLayout(1032, 1376);
    expect(L.rail.stacked).toBe(true);
    expect(L.dock.y).toBeGreaterThan(L.rail.y);
    expect(L.dock.x + L.dock.w).toBeLessThanOrEqual(L.rail.logW);
  });
});
