/** Playmat mode's layouts (spec 2026-12-22): the board over the whole window, with no rail. */
import { describe, expect, it } from 'vitest';
import {
  computeLayout,
  MIN_CARD_W,
  type Layout,
  type Rect,
  type SideRects,
} from '../src/play/board/layout.ts';
import { computeMat, layoutOnMat, type Safe } from '../src/play/board/matLayout.ts';

const NO_INSETS: Safe = { top: 0, right: 0, bottom: 0, left: 0 };
const hit = (a: Rect, b: Rect) =>
  a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
const inside = (a: Rect, b: Rect) =>
  a.x >= b.x && a.y >= b.y && a.x + a.w <= b.x + b.w && a.y + a.h <= b.y + b.h;
const right = (a: Rect) => a.x + a.w;
const bottom = (a: Rect) => a.y + a.h;

/** Everything the player sees or presses, each a named rectangle. */
function zonesOf(L: Layout): Record<string, Rect> {
  const m = L.mat!;
  // A card's tags hang in the gutter at the right of its slot.
  const tagged = (z: Rect): Rect => ({ ...z, w: z.w + L.tagGutter });
  const side = (name: string, S: SideRects) => ({
    [`${name}.leader`]: tagged(S.leader),
    [`${name}.stage`]: tagged(S.stage),
    [`${name}.deck`]: S.deck,
    [`${name}.trash`]: S.trash,
    [`${name}.donDeck`]: S.donDeck,
    [`${name}.cost`]: S.cost,
    [`${name}.life`]: S.life,
    [`${name}.charArea`]: S.charArea!,
  });
  return {
    ...side('opp', L.opp),
    ...side('me', L.me),
    oppId: L.oppId,
    oppHand: L.oppHand,
    hand: L.hand,
    plate: m.plate,
    endTurn: m.endTurn,
    rewind: m.rewind,
    menu: m.menu,
  };
}

/** What must hold for every mat, whatever its size. */
function check(L: Layout | null, W: number, H: number, safe = NO_INSETS): asserts L is Layout {
  const at = `${W}×${H}`;
  expect(L, at).not.toBeNull();
  if (!L) return;
  const page = {
    x: safe.left,
    y: safe.top,
    w: W - safe.left - safe.right,
    h: H - safe.top - safe.bottom,
  };
  expect(L, at).toMatchObject({ supported: true, arrangement: 'playmat', W, H, pageH: H });
  expect(L.boardW, at).toBe(W);
  expect(L.mat!.page, at).toEqual(page);
  expect(L.rail, at).toMatchObject({ x: W, y: 0, w: 0, h: 0, stacked: false });
  expect(L.card.w, at).toBeGreaterThanOrEqual(MIN_CARD_W);

  const zones = Object.entries(zonesOf(L));
  for (const [name, z] of zones) {
    expect(z.w, `${at} ${name}`).toBeGreaterThan(0);
    expect(z.h, `${at} ${name}`).toBeGreaterThan(0);
    expect(inside(z, page), `${at} ${name} on screen`).toBe(true);
  }
  zones.forEach(([an, a], i) =>
    zones
      .slice(i + 1)
      .forEach(([bn, b]) => expect(hit(a, b), `${at} ${an} and ${bn} overlap`).toBe(false)),
  );

  // A rested card, turned and scaled, stays in its slot. Upright it has its tags below it, so it
  // uses its own gutter too, up to the gap before the next card.
  const restedW = L.card.h * (L.restScale ?? 1);
  for (const S of [L.opp, L.me]) {
    expect(S.chars, at).toHaveLength(5);
    for (const z of [...S.chars, S.leader, S.stage]) {
      expect(z.w, at).toBeGreaterThanOrEqual(L.card.w);
      expect(z.h, at).toBeGreaterThanOrEqual(L.card.h);
      expect(restedW, at).toBeLessThanOrEqual(z.w + (L.restScale ? L.tagGutter : 0) + 0.001);
    }
    const slots = [...S.chars].sort((a, b) => a.x - b.x);
    slots.forEach((z, i) => {
      expect(inside({ ...z, w: z.w + L.tagGutter }, S.charArea!), at).toBe(true);
      if (i) expect(right(slots[i - 1]!) + L.tagGutter, at).toBeLessThan(z.x);
    });
    // The Life stack and the DON!! pieces fit the rectangles they are drawn in.
    expect(S.lifeCard!.h + 8, at).toBeLessThan(S.life.h);
    expect(S.lifeCard!.w, at).toBeLessThanOrEqual(S.life.w);
    expect(S.don!.token.h, at).toBeLessThan(S.cost.h);
    expect(S.don!.deck.w, at).toBeLessThanOrEqual(S.donDeck.w);
    expect(S.don!.deck.h, at).toBeLessThanOrEqual(S.donDeck.h);
  }

  // The marks above the hand's cards have room of their own, under every card and DON!!.
  const above = Math.max(bottom(L.me.leader), L.peek ? 0 : bottom(L.me.cost));
  expect(L.hand.y - above, at).toBeGreaterThanOrEqual(20);
  // A hand that shows whole stops short of the window's edge.
  if (!L.peek) expect(H - bottom(L.hand), at).toBeGreaterThanOrEqual(Math.max(8, safe.bottom));

  const m = L.mat!;
  for (const k of ['menu', 'endTurn', 'rewind'] as const)
    expect(m[k].h, `${at} ${k}`).toBeGreaterThanOrEqual(44);
  expect(m.menu.w, at).toBeGreaterThanOrEqual(44);
  expect(m.endTurn.w, at).toBeGreaterThanOrEqual(160);
  // The plate holds the turn plate and the last move, side by side or one under the other.
  expect(inside(m.last, m.plate), at).toBe(true);
  expect(inside(L.midCentre, m.plate), at).toBe(true);
  expect(hit(m.last, L.midCentre), at).toBe(false);
  expect(m.last.w, at).toBeGreaterThanOrEqual(180);
  expect(L.midCentre.w, at).toBeGreaterThanOrEqual(320);
  expect(m.last.h, at).toBeGreaterThanOrEqual(24);
  // A prompt over the midline leaves End turn, Rewind and your Characters alone.
  expect(inside(m.centre, page), at).toBe(true);
  for (const z of [m.endTurn, m.rewind, L.me.charArea!, m.menu])
    expect(hit(m.centre, z), at).toBe(false);
  expect(m.centre.w, at).toBeGreaterThanOrEqual(320);
  // The sheet runs from just under the plate to the bottom, full width.
  expect([m.sheet.x, m.sheet.w], at).toEqual([page.x, page.w]);
  expect(bottom(m.sheet), at).toBe(bottom(page));
  expect(m.sheet.y, at).toBeGreaterThanOrEqual(bottom(m.plate));
  expect(m.sheet.y - bottom(m.plate), at).toBeLessThanOrEqual(12);
  expect(hit(m.sheet, m.endTurn), at).toBe(false);
  expect(inside(m.hold, page), at).toBe(true);
  // Five opening cards fit, clear of the plate.
  const five = 5 * L.mulligan.card.w + 40;
  expect(L.axis - five / 2, at).toBeGreaterThanOrEqual(page.x);
  expect(L.axis + five / 2, at).toBeLessThanOrEqual(right(page));
  expect(L.mulligan.y, at).toBeGreaterThanOrEqual(bottom(m.plate));
}

/** Records the card's width against the normal layout's at the same size. */
function record(L: Layout, W: number, H: number): number {
  const now = computeLayout(W, H);
  const ratio = L.card.w / now.card.w;
  console.info(
    `mat ${W}×${H}: card ${L.card.w} px, today ${now.supported ? now.card.w : 'unsupported'}` +
      `${now.supported ? ` (${ratio.toFixed(2)}×)` : ''}, gutter ${L.tagGutter}`,
  );
  return ratio;
}

/** An iPad's status bar and home indicator. */
const IPAD: Safe = { top: 24, right: 0, bottom: 20, left: 0 };

describe('the mat, sideways', () => {
  for (const [W, H] of [
    [1180, 820],
    [1194, 834],
    [1366, 1024],
  ] as const) {
    it(`${W}×${H}: bigger cards, your DON!! at the left, the hand peeking`, () => {
      const L = computeMat(W, H);
      check(L, W, H);
      expect(record(L, W, H)).toBeGreaterThanOrEqual(1.2);
      // Tags keep the least gutter the normal layout asks for, and rested cards are full size.
      expect(L.tagGutter).toBeGreaterThanOrEqual(16);
      expect(L.restScale ?? 1).toBe(1);
      const column = L.me.charArea!.x;
      expect(right(L.me.cost)).toBeLessThan(column);
      expect(right(L.me.donDeck)).toBeLessThan(column);
      expect(L.me.cost.w).toBeGreaterThanOrEqual(0.9 * L.card.w);
      // The cost area sits beside your Characters; the DON!! deck and Life beside your Leader.
      expect(L.me.cost.y).toBe(L.me.chars[0]!.y);
      expect(L.me.donDeck.y).toBe(L.me.leader.y);
      expect(L.me.life.y).toBe(L.me.leader.y);
      expect(L.peek).toBe(true);
      expect(L.hand.h).toBe(Math.round(0.3 * L.card.h));
      expect(L.mat!.rewind.y).toBeGreaterThan(L.me.leader.y);
    });
  }

  it('in full screen everything is clear of Safari’s ✕ at the top left', () => {
    for (const [W, H, corner] of [
      [1210, 834, 80],
      [1201, 789, 85],
      [1024, 1486, 99],
      [1376, 1032, 80],
      [1032, 1376, 80],
    ] as const) {
      const safe = { ...IPAD, corner };
      const L = computeMat(W, H, safe)!;
      check(L, W, H, safe);
      const x = { x: 0, y: 0, w: corner, h: corner };
      for (const z of [L.mat!.menu, L.oppId!, L.opp.cost, L.opp.trash, L.opp.chars[4]!])
        expect(hit(z, x), `${W}×${H}`).toBe(false);
    }
  });

  it("the opponent's side is mirrored (D3)", () => {
    const L = computeMat(1180, 820)!;
    const { opp, me } = L;
    expect(me.life.x).toBeLessThan(me.leader.x);
    expect(me.leader.x).toBeLessThan(me.stage.x);
    expect(me.stage.x).toBeLessThan(me.deck.x);
    expect(me.deck.x).toBeLessThan(me.trash.x);
    expect(opp.life.x).toBeGreaterThan(opp.leader.x);
    expect(opp.stage.x).toBeLessThan(opp.leader.x);
    expect(opp.deck.x).toBeLessThan(opp.stage.x);
    expect(opp.trash.x).toBeLessThan(opp.deck.x);
    expect(opp.chars.map((c) => c.x)).toEqual([...me.chars.map((c) => c.x)].reverse());
    // Rows from the top: theirs down to the Characters, the plate, then yours.
    expect(opp.leader.y).toBeLessThan(opp.chars[0]!.y);
    expect(opp.chars[0]!.y).toBeLessThan(L.mid.y);
    expect(L.mid.y).toBeLessThan(me.chars[0]!.y);
    expect(me.chars[0]!.y).toBeLessThan(me.leader.y);
  });

  it('nothing goes under the status bar, the home indicator or a side inset', () => {
    check(computeMat(1194, 834, IPAD), 1194, 834, IPAD);
    const sides = { top: 0, right: 30, bottom: 20, left: 30 };
    check(computeMat(1366, 1024, sides), 1366, 1024, sides);
  });

  it('desktop windows get it too', () => {
    for (const [W, H] of [
      [1280, 720],
      [1920, 1080],
      [2560, 1300],
    ] as const) {
      const L = computeMat(W, H);
      check(L, W, H);
      expect(record(L, W, H), `${W}×${H}`).toBeGreaterThan(1);
    }
  });

  it('is null where cards would drop under the least size', () => {
    expect(computeMat(300, 300)).toBeNull();
    expect(computeMat(1280, 600)).toBeNull();
    // Every size across the range is either sound or null.
    for (let W = 720; W <= 2000; W += 80)
      for (let H = 560; H <= Math.min(W, 1200); H += 80) {
        const L = computeMat(W, H, IPAD);
        if (L) check(L, W, H, IPAD);
      }
  });
});

describe('the mat, upright', () => {
  // The normal layout's cards are 94 px at both sizes; the shorter one is limited by its height.
  for (const [W, H, least] of [
    [1024, 1473, 1.6],
    [1024, 1366, 1.4],
  ] as const) {
    it(`${W}×${H}: five columns, both cost rows thin, the whole hand showing`, () => {
      const L = computeMat(W, H);
      check(L, W, H);
      expect(record(L, W, H)).toBeGreaterThanOrEqual(least);
      expect(L.tagGutter).toBeGreaterThanOrEqual(16);
      const { opp, me } = L;
      const columns = me.chars.map((c) => c.x);
      expect(columns).toEqual([...columns].sort((a, b) => a - b));
      const xs = (...zs: Rect[]) => zs.map((z) => z.x);
      expect(xs(me.life, me.stage, me.leader, me.deck, me.trash)).toEqual(columns);
      expect(xs(opp.trash, opp.deck, opp.leader, opp.stage, opp.life)).toEqual(columns);
      expect(xs(...opp.chars)).toEqual([...columns].reverse());
      // The scale is ruling 2's: a rested card fills its column but for the gap.
      const pitch = columns[1]! - columns[0]!;
      expect(L.restScale!).toBeLessThan(1);
      expect(L.restScale! * L.card.h).toBeCloseTo(pitch - L.gap, 5);

      // Rows, top to bottom.
      const rows = [
        opp.cost,
        opp.leader,
        opp.chars[0]!,
        L.mid,
        me.chars[0]!,
        me.leader,
        me.cost,
        L.hand,
      ];
      rows.slice(1).forEach((z, i) => expect(z.y).toBeGreaterThanOrEqual(bottom(rows[i]!)));
      for (const S of [opp, me]) {
        expect(S.cost.h).toBeLessThan(0.4 * L.card.h);
        expect(S.donDeck.y).toBe(S.cost.y);
        // Wide enough for the "DON!! deck" label and its count.
        expect(S.donDeck.w).toBeGreaterThanOrEqual(76);
      }
      // The whole hand, not a peek.
      expect(L.peek).toBe(false);
      expect(L.hand.h).toBeGreaterThanOrEqual(L.card.h);
      expect(L.hand.w).toBeGreaterThanOrEqual(5 * L.card.w);
      expect(right(L.mat!.rewind)).toBeLessThan(L.midCentre.x);
      expect(L.mat!.last.y).toBeGreaterThanOrEqual(bottom(L.midCentre));
    });
  }

  it('nothing goes under the status bar or the home indicator', () => {
    check(computeMat(1024, 1473, IPAD), 1024, 1473, IPAD);
    check(computeMat(1024, 1366, IPAD), 1024, 1366, IPAD);
    const sides = { top: 24, right: 30, bottom: 20, left: 30 };
    check(computeMat(1024, 1473, sides), 1024, 1473, sides);
  });

  it('an 11-inch iPad at its own width gets it, where the normal layout does not fit', () => {
    const L = computeMat(834, 1194);
    check(L, 834, 1194);
    record(L, 834, 1194);
    expect(L.tagGutter).toBeGreaterThanOrEqual(16);
  });

  it('every other size is sound or null', () => {
    expect(computeMat(400, 800)).toBeNull();
    for (let W = 480; W <= 1800; W += 60)
      for (let H = W + 40; H <= 2400; H += 120) {
        const L = computeMat(W, H, IPAD);
        if (L) check(L, W, H, IPAD);
      }
  });
});

describe('layoutOnMat', () => {
  it('lays out the mat, inside the insets it is given', () => {
    const L = layoutOnMat(1180, 820);
    expect(L).toEqual(computeMat(1180, 820));
    expect(L.arrangement).toBe('playmat');
    expect(L.mat).toBeDefined();
    expect(L.matFallback).toBeUndefined();
    expect(layoutOnMat(1194, 834, IPAD)).toEqual(computeMat(1194, 834, IPAD));
    expect(layoutOnMat(1024, 1473).peek).toBe(false);
  });

  it('falls back to the normal layout where the mat does not fit but the board does', () => {
    // The largest such window at a height the mat is too short for.
    const H = 600;
    let W = 2000;
    while (W > 0 && !(computeMat(W, H) === null && computeLayout(W, H).supported)) W--;
    expect(W).toBeGreaterThan(0);
    const { matFallback, ...L } = layoutOnMat(W, H);
    expect(matFallback).toBe(true);
    expect(L).toEqual(computeLayout(W, H));
    expect(L.mat).toBeUndefined();
  });

  it('the normal layout has nothing of the mat', () => {
    for (const [W, H] of [
      [1280, 720],
      [1024, 1473],
    ] as const) {
      const L = computeLayout(W, H);
      for (const k of ['mat', 'matFallback', 'restScale']) expect(L).not.toHaveProperty(k);
      expect(L.rail.w).toBeGreaterThan(0);
    }
  });
});
