/** The card detail pulled bigger by a corner (owner, 2026-12-27). */
import { describe, expect, it } from 'vitest';
import { pulled } from '../src/play/game/dockMoves.ts';
import { CORNERS, fill, placed } from '../src/play/game/dockSize.ts';

const page = { x: 0, y: 20, w: 1000, h: 700 };
const box = { x: 300, y: 200, w: 320, h: 300 };

describe('the card detail’s size', () => {
  it.each(CORNERS)('%s: the corner across from it stays, whatever the pull', (corner) => {
    const west = corner.endsWith('w');
    const north = corner.startsWith('n');
    for (const [dx, dy] of [
      [40, 30],
      [-40, -30],
      [5000, 5000],
      [-5000, -5000],
    ] as const) {
      const r = pulled(box, corner, dx, dy, page);
      if (west) expect(r.x + r.w).toBe(box.x + box.w);
      else expect(r.x).toBe(box.x);
      if (north) expect(r.y + r.h).toBe(box.y + box.h);
      else expect(r.y).toBe(box.y);
      expect(r.w).toBeGreaterThanOrEqual(240);
      expect(r.h).toBeGreaterThanOrEqual(160);
      expect(r.x).toBeGreaterThanOrEqual(page.x);
      expect(r.y).toBeGreaterThanOrEqual(page.y);
      expect(r.x + r.w).toBeLessThanOrEqual(page.x + page.w);
      expect(r.y + r.h).toBeLessThanOrEqual(page.y + page.h);
    }
  });

  it('the next card opens as large, at its usual end, no lower than its usual place', () => {
    const place = { x: 672, y: 28, w: 320, h: 300 };
    expect(placed({ w: 600, h: 650 }, place, page)).toEqual({ x: 392, y: 28, w: 600, h: 300 });
    // Asked for by its button: over the bar too, and still in the window.
    expect(placed({ w: 600, h: 650 }, place, page, page.h).h).toBe(650);
  });

  it('wide has the words beside the scan, tall and narrow has them under it', () => {
    expect(fill({ x: 0, y: 0, w: 700, h: 600 }).look).toBe('beside');
    expect(fill({ x: 0, y: 0, w: 380, h: 600 }).look).toBe('below');
    expect(fill({ x: 0, y: 0, w: 320, h: 300 }).look).toBe('');
  });
});
