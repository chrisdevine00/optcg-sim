/** The playmat's layouts (design 2026-12-26): every screen it is drawn for, and what must hold on each. */
import { describe, expect, it } from 'vitest';
import { computeLayout, type Layout, type Rect, type SideRects } from '../src/play/board/layout.ts';
import {
  charRow,
  computeMat,
  donFans,
  fan,
  layoutOnMat,
  MAT_MIN_W,
  type Safe,
} from '../src/play/board/matLayout.ts';

const NO_INSETS: Safe = { top: 0, right: 0, bottom: 0, left: 0 };
/** An iPad's status bar and home indicator. */
const IPAD: Safe = { top: 24, right: 0, bottom: 20, left: 0 };
const bottom = (a: Rect) => a.y + a.h;
const right = (a: Rect) => a.x + a.w;
// (Rounded edges may meet.)
const hit = (a: Rect, b: Rect) =>
  a.x < right(b) - 1 && b.x < right(a) - 1 && a.y < bottom(b) - 1 && b.y < bottom(a) - 1;

const piles = (S: SideRects) => ({
  leader: S.leader,
  stage: S.stage,
  deck: S.deck,
  trash: S.trash,
  donDeck: S.donDeck,
  cost: S.cost,
  life: S.life,
  characters: S.charArea!,
});

/** What must hold on every mat. The far row of the opponent's side may run off the top, as drawn. */
function check(L: Layout | null, W: number, H: number, safe = NO_INSETS): asserts L is Layout {
  const at = `${W}×${H}`;
  expect(L, at).not.toBeNull();
  if (!L) return;
  const m = L.mat!;
  expect(L, at).toMatchObject({ supported: true, arrangement: 'playmat', W, H, boardW: W });
  expect(L.card.w, at).toBeGreaterThanOrEqual(MAT_MIN_W);
  const zones: [string, Rect][] = [
    ...Object.entries(piles(L.me)).map(([k, z]): [string, Rect] => [`my ${k}`, z]),
    ...Object.entries(piles(L.opp)).map(([k, z]): [string, Rect] => [`their ${k}`, z]),
    ['bar', m.bar],
  ];
  for (const [name, z] of zones) {
    expect(z.x, `${at} ${name}`).toBeGreaterThanOrEqual(m.page.x);
    expect(right(z), `${at} ${name}`).toBeLessThanOrEqual(right(m.page));
    expect(z.w, `${at} ${name}`).toBeGreaterThan(0);
    // Every one of them shows enough of itself to be seen and pressed.
    const shown = Math.min(bottom(z), bottom(m.page)) - Math.max(z.y, m.page.y);
    expect(shown, `${at} ${name}`).toBeGreaterThanOrEqual(0.25 * z.h);
  }
  zones.forEach(([an, a], i) =>
    zones
      .slice(i + 1)
      .forEach(([bn, b]) => expect(hit(a, b), `${at}: ${an} over ${bn}`).toBe(false)),
  );
  for (const S of [L.me, L.opp])
    for (const c of S.chars) {
      expect(c.x, at).toBeGreaterThanOrEqual(S.charArea!.x);
      expect(right(c), at).toBeLessThanOrEqual(right(S.charArea!));
    }
  // Rows from the top: theirs, the bar, yours, and your hand over the last one.
  expect(bottom(L.opp.charArea!), at).toBeLessThanOrEqual(m.bar.y + 1);
  expect(L.me.charArea!.y, at).toBeGreaterThanOrEqual(bottom(m.bar) - 3);
  expect(L.hand.y, at).toBeGreaterThan(bottom(L.me.leader) - 1);
  expect(H - safe.bottom - L.hand.y, at).toBeGreaterThanOrEqual(0.3 * L.card.h);
  expect(m.menu.w, at).toBeGreaterThanOrEqual(44);
  expect(m.menu.h, at).toBeGreaterThanOrEqual(44);
  expect(right(m.menu), at).toBeLessThanOrEqual(right(m.page) + 4);
  expect(bottom(m.tray), at).toBeLessThanOrEqual(m.bar.y);
  expect(m.tray.y, at).toBeGreaterThanOrEqual(m.page.y);
}

describe('the mat', () => {
  it.each([
    // iPhones, the small one in Safari with its bars; then iPads, both ways up; then desktops.
    [375, 553, 'phone'],
    [393, 659, 'phone'],
    [430, 839, 'phone'],
    [744, 1080, 'upright'],
    [834, 1107, 'upright'],
    [1024, 1431, 'upright'],
    [1133, 691, 'wide'],
    [1194, 790, 'wide'],
    [1366, 980, 'wide'],
    [1280, 720, 'wide'],
    [1440, 900, 'wide'],
    [1920, 1080, 'wide'],
    [2560, 1300, 'wide'],
  ])('%i×%i is %s', (W, H, shape) => {
    const L = computeMat(W, H);
    check(L, W, H);
    expect(L.mat!.shape).toBe(shape);
  });

  it('keeps its bar and its buttons clear of the status bar and the home indicator', () => {
    for (const [W, H] of [
      [834, 1194],
      [1194, 834],
      [393, 852],
    ] as const)
      check(computeMat(W, H, IPAD), W, H, IPAD);
    const sides = { top: 0, right: 30, bottom: 20, left: 30 };
    check(computeMat(1366, 1024, sides), 1366, 1024, sides);
  });

  it('every size it takes is sound, and the others are null', () => {
    expect(computeMat(300, 300)).toBeNull();
    // A phone on its side: its cards would be too small to read.
    expect(computeMat(852, 393)).toBeNull();
    for (let W = 340; W <= 2000; W += 83)
      for (let H = 480; H <= 1500; H += 85) {
        const L = computeMat(W, H, IPAD);
        if (L) check(L, W, H, IPAD);
      }
  });

  it('has the opponent across the table: their side is yours turned half round', () => {
    for (const [W, H] of [
      [834, 1107],
      [1194, 790],
      [393, 659],
    ] as const) {
      const { me, opp, axis } = computeMat(W, H)!;
      expect(me.stage.x).toBeGreaterThan(me.leader.x);
      for (const k of ['leader', 'stage', 'deck', 'trash', 'donDeck', 'cost', 'life'] as const)
        expect(opp[k].x + right(me[k]), k).toBe(2 * axis);
    }
  });
});

describe('a row of Characters', () => {
  const L = computeMat(834, 1107)!;
  const area = L.me.charArea!;
  it.each([
    [[false]],
    [[true]],
    [[false, false, true]],
    [[false, false, false, false, false]],
    [[true, true, true, true, true]],
    [[true, false, true, false, true]],
  ])('%j stands in the middle and fits', (rested) => {
    const row = charRow(area, L.card, rested);
    expect(row).toHaveLength(rested.length);
    expect(row[0]!.x).toBeGreaterThanOrEqual(area.x);
    expect(right(row.at(-1)!)).toBeLessThanOrEqual(right(area) + 0.01);
    row.slice(1).forEach((c, i) => expect(c.x).toBeGreaterThanOrEqual(right(row[i]!) + 1));
    expect(row[0]!.x - area.x).toBeCloseTo(right(area) - right(row.at(-1)!), 3);
    // A rested card is never smaller than a column.
    for (const c of row) expect(c.w).toBeGreaterThanOrEqual(L.card.w - 0.01);
  });

  it('is empty with nobody in it', () => expect(charRow(area, L.card, [])).toEqual([]));
});

describe('the hand and the DON!!', () => {
  it('a hand of any size stays in its span', () => {
    for (const [W, H] of [
      [375, 553],
      [834, 1107],
      [1194, 790],
    ] as const) {
      const L = computeMat(W, H)!;
      for (const n of [1, 2, 5, 9, 14]) {
        const cards = fan(n, L.hand, L.mat!.hand);
        expect(cards).toHaveLength(n);
        expect(cards[0]!.x).toBeGreaterThanOrEqual(L.hand.x - 0.01);
        expect(cards.at(-1)!.x + L.mat!.hand.w).toBeLessThanOrEqual(right(L.hand) + 0.01);
      }
    }
    expect(fan(0, { x: 0, y: 0, w: 100, h: 100 }, { w: 10, h: 14 })).toEqual([]);
  });

  it('ten DON!! fit, standing at the left and lying at the right', () => {
    for (const [W, H] of [
      [375, 553],
      [834, 1107],
      [1194, 790],
    ] as const) {
      const L = computeMat(W, H)!;
      const { cost } = L.me;
      for (let up = 0; up <= 10; up++) {
        const d = donFans(cost, L.card, up, 10 - up);
        for (const x of d.active) expect(x + L.card.w).toBeLessThanOrEqual(right(cost) + 0.01);
        for (const x of d.rested) expect(x).toBeGreaterThanOrEqual(cost.x - 0.01);
        if (up > 0 && up < 10)
          expect(d.active.at(-1)! + L.card.w).toBeLessThanOrEqual(d.rested[0]! + 1);
      }
    }
  });
});

describe('layoutOnMat', () => {
  it('is the mat, or the normal board with the reason where the mat does not fit', () => {
    expect(layoutOnMat(1180, 820)).toEqual(computeMat(1180, 820));
    const { matFallback, ...L } = layoutOnMat(852, 393);
    expect(matFallback).toBe(true);
    expect(L).toEqual(computeLayout(852, 393));
  });

  it('the normal layout has nothing of the mat', () => {
    const L = computeLayout(1280, 720);
    for (const k of ['mat', 'matFallback', 'restScale']) expect(L).not.toHaveProperty(k);
  });
});
