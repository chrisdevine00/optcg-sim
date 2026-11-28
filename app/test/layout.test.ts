import { describe, expect, it } from 'vitest';
import { computeLayout, computeRows, type Rect } from '../src/play/board/layout.ts';

const xywh = (r: Rect) => [r.x, r.y, r.w, r.h];

describe('board layout: the playmat arrangement (board.md §3.1, §3.2, M11)', () => {
  it('reproduces the 1280×720 table', () => {
    const L = computeLayout(1280, 720);
    expect(L.supported).toBe(true);
    expect(L.arrangement).toBe('playmat');
    expect(L.card).toEqual({ w: 80, h: 112 });
    expect(L.peek).toBe(true);
    expect(L.tagGutter).toBe(30);
    expect(L.axis).toBe(480);
    expect(xywh(L.oppId)).toEqual([110, 0, 244, 28]);
    expect(xywh(L.oppHand)).toEqual([360, 0, 420, 28]);
    // The opponent's DON!! deck and Trash are smaller piles beside their strip.
    expect(L.opp.pile).toEqual({ w: 57, h: 79 });
    expect(xywh(L.opp.donDeck)).toEqual([32, 0, 57, 79]);
    expect(xywh(L.opp.trash)).toEqual([872, 0, 57, 79]);
    expect(xywh(L.opp.cost)).toEqual([110, 34, 740, 45]);
    expect(xywh(L.opp.life)).toEqual([16, 85, 88, 230]);
    expect(xywh(L.opp.leader)).toEqual([424, 85, 112, 112]);
    expect(xywh(L.opp.stage)).toEqual([572, 85, 112, 112]);
    expect(xywh(L.opp.deck)).toEqual([860, 85, 80, 112]);
    expect(L.opp.chars.map((c) => c.x)).toEqual([128, 276, 424, 572, 720]);
    expect(L.opp.chars[0]!.y).toBe(203);
    expect(xywh(L.opp.charArea!)).toEqual([125, 199, 740, 120]);
    expect(xywh(L.mid)).toEqual([16, 321, 928, 36]);
    expect(L.me.chars[0]!.y).toBe(363);
    expect(xywh(L.me.life)).toEqual([16, 363, 88, 230]);
    expect(xywh(L.me.leader)).toEqual([424, 481, 112, 112]);
    expect(xywh(L.me.stage)).toEqual([572, 481, 112, 112]);
    expect(xywh(L.me.deck)).toEqual([860, 481, 80, 112]);
    expect(xywh(L.me.cost)).toEqual([110, 599, 740, 45]);
    // Yours are full size, reaching down beside the peeking hand.
    expect(L.me.pile).toEqual({ w: 80, h: 112 });
    expect(xywh(L.me.donDeck)).toEqual([20, 599, 80, 112]);
    expect(xywh(L.me.trash)).toEqual([860, 599, 80, 112]);
    expect(xywh(L.hand)).toEqual([110, 650, 740, 67]);
    // The rail is revision 2's, unchanged.
    expect(L.rail).toMatchObject({ x: 960, w: 320, head: 44, notice: 32 });
    expect(L.rail.decision).toEqual({ top: 472, parts: [36, 148, 64] });
    expect(L.rail.tall).toEqual({ top: 200, parts: [36, 420, 64] });
    expect(xywh(L.dock)).toEqual([872, 80, 400, 384]);
    expect(xywh(L.dockAlt)).toEqual([16, 34, 400, 384]);
    expect(L.mulligan.card).toEqual({ w: 92, h: 129 });
    expect(L.mulligan.y + L.mulligan.card.h).toBeLessThanOrEqual(481 - 4);
  });

  it('reproduces the 1920×1080 table', () => {
    const L = computeLayout(1920, 1080);
    expect(L.density).toBe('roomy');
    expect(L.arrangement).toBe('playmat');
    expect(L.card).toEqual({ w: 119, h: 166 });
    expect(L.tagGutter).toBe(44);
    expect(L.axis).toBe(760);
    expect(xywh(L.oppId)).toEqual([161, 0, 411, 40]);
    expect(xywh(L.oppHand)).toEqual([582, 0, 708, 40]);
    expect(xywh(L.opp.donDeck)).toEqual([46, 0, 83, 116]);
    expect(xywh(L.opp.cost)).toEqual([161, 50, 1198, 66]);
    expect(xywh(L.opp.life)).toEqual([24, 126, 127, 342]);
    expect(xywh(L.opp.leader)).toEqual([677, 126, 166, 166]);
    expect(xywh(L.opp.stage)).toEqual([897, 126, 166, 166]);
    expect(xywh(L.opp.deck)).toEqual([1373, 126, 119, 166]);
    expect(xywh(L.opp.trash)).toEqual([1391, 0, 83, 116]);
    expect(L.opp.chars.map((c) => c.x)).toEqual([237, 457, 677, 897, 1117]);
    expect(xywh(L.mid)).toEqual([24, 478, 1472, 52]);
    expect(L.me.chars[0]!.y).toBe(540);
    expect(xywh(L.me.leader)).toEqual([677, 716, 166, 166]);
    expect(xywh(L.me.cost)).toEqual([161, 892, 1198, 66]);
    expect(xywh(L.me.trash)).toEqual([1373, 892, 119, 166]);
    expect(xywh(L.hand)).toEqual([161, 968, 1198, 100]);
    expect(L.rail.decision).toEqual({ top: 744, parts: [44, 220, 72] });
    expect(L.rail.tall).toEqual({ top: 216, parts: [44, 748, 72] });
    expect(xywh(L.dock)).toEqual([1432, 92, 480, 644]);
    expect(xywh(L.dockAlt)).toEqual([24, 50, 480, 644]);
  });

  it('every zone stays on the board and no two zones of a side overlap', () => {
    const hit = (a: Rect, b: Rect) =>
      a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
    for (const [W, H] of [
      [1280, 720],
      [1920, 1080],
      [1180, 740],
      [1280, 800],
      [1440, 900],
      [1536, 730],
      [2560, 1300],
    ] as const) {
      const L = computeLayout(W, H);
      expect(L.arrangement, `${W}×${H}`).toBe('playmat');
      expect(L.card.w, `${W}×${H}`).toBeGreaterThanOrEqual(76);
      for (const S of [L.opp, L.me]) {
        const zones = [S.donDeck, S.cost, S.life, S.leader, S.stage, S.deck, S.trash, ...S.chars];
        for (const z of zones) {
          expect(z.x, `${W}×${H}`).toBeGreaterThanOrEqual(0);
          expect(z.y, `${W}×${H}`).toBeGreaterThanOrEqual(0);
          expect(z.x + z.w, `${W}×${H}`).toBeLessThanOrEqual(L.boardW);
          expect(z.y + z.h, `${W}×${H}`).toBeLessThanOrEqual(H);
        }
        zones.forEach((a, i) =>
          zones.slice(i + 1).forEach((b) => expect(hit(a, b), `${W}×${H}`).toBe(false)),
        );
        // The hand's own band never reaches under your DON!! deck or Trash.
        expect(hit(L.hand, L.me.donDeck) || hit(L.hand, L.me.trash)).toBe(false);
      }
    }
  });

  it("windows too short or narrow for 76 px cards keep revision 2's rows (§6.3)", () => {
    const a = computeLayout(1180, 740);
    expect(a.arrangement).toBe('playmat');
    expect(a.card).toEqual({ w: 81, h: 113 });
    expect(a.rail.w).toBe(280);
    const b = computeLayout(1024, 690);
    expect(b.arrangement).toBe('rows');
    expect(b.card).toEqual({ w: 80, h: 112 });
    expect(b.rail.w).toBe(264);
    expect(b.axis).toBe(430);
    expect(b.stacked).toBe(true);
    expect(xywh(b.me.leader)).toEqual([374, 448, 112, 112]);
    expect(xywh(b.me.deck)).toEqual([668, 448, 80, 52]);
    expect(xywh(b.me.trash)).toEqual([668, 508, 80, 52]);
    expect(xywh(b.hand)).toEqual([12, 570, 736, 112]);
    expect(b.rail.decision.top).toBe(426);
    expect(b.rail.decision.parts).toEqual([36, 148, 80]);
    const c = computeLayout(1280, 600);
    expect(c.arrangement).toBe('rows');
    expect(c.card).toEqual({ w: 77, h: 108 });
    expect(c.peek).toBe(true);
    expect(c.rail.tall.top).toBe(76);
    expect(computeLayout(900, 500).supported).toBe(false);
  });

  it('the rows arrangement is revision 2, unchanged', () => {
    const L = computeRows(1280, 720);
    expect(L.arrangement).toBe('rows');
    expect(L.card).toEqual({ w: 84, h: 117 });
    expect(xywh(L.opp.cost)).toEqual([88, 40, 185, 117]);
    expect(xywh(L.opp.life)).toEqual([289, 40, 117, 117]);
    expect(xywh(L.me.leader)).toEqual([422, 463, 117, 117]);
    expect(xywh(L.hand)).toEqual([16, 592, 928, 117]);
    const R = computeRows(1920, 1080);
    expect(R.card).toEqual({ w: 126, h: 176 });
    expect(xywh(R.me.leader)).toEqual([672, 692, 176, 176]);
  });

  it('keeps the 320 px rail (and so the coach) at 1280 wide and taller than 720', () => {
    // 1280×800 once grew the cards until the rail fell to 280 px, under the coach's 320.
    for (const H of [721, 768, 800, 832, 900, 1024]) {
      const L = computeLayout(1280, H);
      expect(L.supported).toBe(true);
      expect(L.rail.w, `1280×${H}`).toBe(320);
      expect(L.card.w, `1280×${H}`).toBeGreaterThanOrEqual(computeLayout(1280, 720).card.w);
    }
    for (const W of [1366, 1440, 1536]) expect(computeLayout(W, 900).rail.w).toBe(320);
  });
});
