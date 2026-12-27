/** Where the mat puts what floats over it: the card preview, and the card that is held. */
import { describe, expect, it } from 'vitest';
import { layoutOnMat } from '../src/play/board/matLayout.ts';
import type { G } from '../src/play/game/ui.ts';
import { matDock } from '../src/play/mat/dockPlace.ts';
import { holdPlace, seen } from '../src/play/mat/MatHold.tsx';

const box = (x: number, y: number, width: number, height: number) =>
  ({ x, y, width, height, right: x + width, bottom: y + height }) as DOMRect;
const NO_EDGE = { top: 0, right: 0, bottom: 0, left: 0 };

describe('the card preview on the mat', () => {
  it.each([
    [1180, 820],
    [834, 1107],
    [393, 659],
  ])('%i×%i: on the other side of the bar from its card, and on the page', (W, H) => {
    const L = layoutOnMat(W, H, NO_EDGE);
    const m = L.mat!;
    for (const z of [...L.me.chars, ...L.opp.chars, L.me.leader, L.opp.leader]) {
      const r = matDock(m, box(z.x, z.y, z.w, z.h));
      const mine = z.y > m.bar.y;
      if (mine) expect(r.y + r.h).toBeLessThanOrEqual(m.bar.y);
      else expect(r.y).toBeGreaterThanOrEqual(m.bar.y + m.bar.h);
      expect(r.x).toBeGreaterThanOrEqual(0);
      expect(r.x + r.w).toBeLessThanOrEqual(W);
      expect(r.y).toBeGreaterThanOrEqual(0);
      expect(r.y + r.h).toBeLessThanOrEqual(H);
      expect(r.h).toBeGreaterThan(200);
    }
  });

  it('is at the end away from its card, and never under Watch’s drawer', () => {
    const m = layoutOnMat(1180, 820, NO_EDGE).mat!;
    expect(matDock(m, box(100, 600, 100, 140)).x).toBeGreaterThan(590);
    expect(matDock(m, box(900, 600, 100, 140)).x).toBeLessThan(590);
    expect(matDock(m, box(100, 600, 100, 140), true).x).toBeLessThan(590);
  });
});

describe('the card a finger holds', () => {
  const card = { id: 'OP17-039' };
  const g = (curtainFor: string | null) =>
    ({ ctl: { curtainFor }, cardOf: () => ({ card, owner: 'p1', zone: 'hand' }) }) as unknown as G;
  it('is shown to the seat it is face up for, and to nobody while the curtain is up', () => {
    expect(seen(g(null), 'h1')?.card).toBe(card);
    // The same seat and the same handles: only the curtain says no.
    expect(seen(g('p1'), 'h1')).toBeNull();
    expect(seen(g('p2'), 'h1')).toBeNull();
  });
});

describe('the held card', () => {
  const NOTCHES = { top: 24, right: 40, bottom: 20, left: 40 };
  it.each([
    [1180, 820],
    [1024, 1473],
    [1366, 1024],
    [1194, 834],
  ])('%i×%i: as large as fits, clear of the notch and the home indicator', (W, H) => {
    for (const safe of [NO_EDGE, NOTCHES]) {
      const r = holdPlace(layoutOnMat(W, H, safe).mat!.hold);
      expect(r.x).toBeGreaterThanOrEqual(safe.left);
      expect(r.y).toBeGreaterThanOrEqual(safe.top);
      expect(r.x + r.w).toBeLessThanOrEqual(W - safe.right);
      expect(r.y + r.h).toBeLessThanOrEqual(H - safe.bottom);
      // Its height fills the window, or its width does, or the scan is at its own size.
      const tall = r.h > H - safe.top - safe.bottom - 60;
      const wide = r.w > W - safe.left - safe.right - 60;
      expect(tall || wide || r.art === 600).toBe(true);
      expect(r.w - r.art).toBeGreaterThan(330);
    }
  });
});
