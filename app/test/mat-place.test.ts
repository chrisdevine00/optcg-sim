/** Where the mat puts what floats over it: the card's details. */
import { describe, expect, it } from 'vitest';
import { layoutOnMat } from '../src/play/board/matLayout.ts';
import { matDock } from '../src/play/mat/dockPlace.ts';

const box = (x: number, y: number, width: number, height: number) =>
  ({ x, y, width, height, right: x + width, bottom: y + height }) as DOMRect;
const NO_EDGE = { top: 0, right: 0, bottom: 0, left: 0 };

describe('the card preview on the mat', () => {
  it.each([
    [1180, 820],
    [834, 1107],
  ])('%i×%i: over the opponent’s side, off the bar, and beside the card it shows', (W, H) => {
    const L = layoutOnMat(W, H, NO_EDGE);
    const m = L.mat!;
    for (const long of [false, true])
      for (const z of [...L.me.chars, ...L.opp.chars, L.me.leader, L.opp.leader]) {
        const r = matDock(m, box(z.x, z.y, z.w, z.h), { long });
        expect(r.y + r.h).toBeLessThanOrEqual(m.bar.y);
        expect(r.x).toBeGreaterThanOrEqual(0);
        expect(r.x + r.w).toBeLessThanOrEqual(W);
        expect(r.y).toBeGreaterThanOrEqual(0);
        expect(r.h).toBeGreaterThan(200);
        if (z.y < m.bar.y && r.w > 300) expect(z.x >= r.x + r.w || r.x >= z.x + z.w).toBe(true);
      }
  });

  it('is at the end away from its card, and never under Watch’s drawer', () => {
    const m = layoutOnMat(1180, 820, NO_EDGE).mat!;
    expect(matDock(m, box(100, 600, 100, 140)).x).toBeGreaterThan(590);
    expect(matDock(m, box(900, 600, 100, 140)).x).toBeLessThan(590);
    expect(matDock(m, box(100, 600, 100, 140), { drawer: true }).x).toBeLessThan(590);
  });
});
