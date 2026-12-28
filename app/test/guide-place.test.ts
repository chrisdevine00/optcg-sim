/**
 * The lesson's guide goes around the mat, never over it: at every window the app is used at it has a
 * place, the mat keeps a layout in what is left, and that layout is the one the mat makes for itself.
 */
import { describe, expect, it } from 'vitest';
import { placeGuide } from '../src/guide/place.ts';
import { computeMat, type Safe } from '../src/play/board/matLayout.ts';

const NONE: Safe = { top: 0, right: 0, bottom: 0, left: 0 };
const NOTCH: Safe = { top: 59, right: 0, bottom: 34, left: 0 };
const WINDOWS: [string, number, number, Safe, string[]][] = [
  ['iPhone SE', 375, 667, NONE, ['phone', 'line']],
  ['iPhone in Safari', 390, 664, NONE, ['phone', 'line']],
  ['iPhone', 390, 844, NOTCH, ['phone']],
  ['iPhone Pro Max', 440, 956, NOTCH, ['phone']],
  ['iPad mini', 744, 1133, NONE, ['top']],
  ['iPad mini sideways', 1133, 744, NONE, ['side']],
  ['iPad 13', 1024, 1366, NONE, ['top']],
  ['iPad 13 sideways', 1366, 1024, NONE, ['side', 'top']],
  ['laptop', 1280, 720, NONE, ['side']],
  ['desktop', 1920, 1080, NONE, ['side']],
];

describe('the guide beside the mat', () => {
  it.each(WINDOWS)('%s (%i x %i)', (_name, w, h, safe, shapes) => {
    const at = placeGuide(w, h, safe);
    expect(shapes).toContain(at.shape);
    // Inside the window and its safe area.
    expect(at.rect.x).toBeGreaterThanOrEqual(safe.left);
    expect(at.rect.y).toBeGreaterThanOrEqual(safe.top);
    expect(at.rect.x + at.rect.w).toBeLessThanOrEqual(w - safe.right);
    expect(at.rect.y + at.rect.h).toBeLessThanOrEqual(h - safe.bottom);
    // What it takes is what the mat is told to leave, on one side only.
    if (at.shape === 'side') expect(at.safe).toEqual({ ...safe, right: safe.right + at.rect.w });
    else expect(at.safe).toEqual({ ...safe, top: safe.top + at.rect.h });
    // The mat still has a layout, with its bar and cards clear of the guide.
    const mat = computeMat(w, h, at.safe);
    expect(mat).not.toBeNull();
    expect(mat!.card.w).toBeGreaterThan(30);
  });

  it('takes more room only while no card gets smaller for it', () => {
    for (const [name, w, h, safe] of WINDOWS) {
      const at = placeGuide(w, h, safe);
      const least = { side: 264, top: 156, phone: 112, line: 0 }[at.shape];
      const taken = at.shape === 'side' ? at.rect.w : at.rect.h;
      if (at.shape === 'line' || taken <= least) continue;
      const inset =
        at.shape === 'side'
          ? { ...safe, right: safe.right + least }
          : { ...safe, top: safe.top + least };
      expect(computeMat(w, h, at.safe)!.card.w, name).toBe(computeMat(w, h, inset)!.card.w);
    }
  });
});
