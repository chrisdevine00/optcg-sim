import { describe, expect, it } from 'vitest';
import {
  computeLayout,
  computeRows,
  placeDock,
  STACKED_RAIL_MIN,
  type Rect,
} from '../src/play/board/layout.ts';

const xywh = (r: Rect) => [r.x, r.y, r.w, r.h];

describe('board layout: the playmat arrangement (board.md §3.1, §3.2, M11)', () => {
  it('reproduces the 1280×720 table', () => {
    const L = computeLayout(1280, 720);
    expect(L.supported).toBe(true);
    expect(L.arrangement).toBe('playmat');
    expect(L.card).toEqual({ w: 76, h: 106 });
    expect(L.peek).toBe(true);
    expect(L.tagGutter).toBe(30);
    expect(L.axis).toBe(480);
    expect(xywh(L.oppId)).toEqual([106, 0, 254, 28]);
    expect(xywh(L.oppHand)).toEqual([366, 0, 418, 28]);
    // The opponent's DON!! deck and Trash are smaller piles beside their strip.
    expect(L.opp.pile).toEqual({ w: 54, h: 76 });
    expect(xywh(L.opp.donDeck)).toEqual([31, 0, 54, 76]);
    expect(xywh(L.opp.trash)).toEqual([875, 0, 54, 76]);
    // Their cost row is short: their DON!! cards hang from under its top edge.
    expect(xywh(L.opp.cost)).toEqual([106, 34, 748, 42]);
    expect(xywh(L.opp.life)).toEqual([16, 82, 84, 218]);
    expect(xywh(L.opp.leader)).toEqual([427, 82, 106, 106]);
    expect(xywh(L.opp.stage)).toEqual([569, 82, 106, 106]);
    expect(xywh(L.opp.deck)).toEqual([864, 82, 76, 106]);
    expect(L.opp.chars.map((c) => c.x)).toEqual([143, 285, 427, 569, 711]);
    expect(L.opp.chars[0]!.y).toBe(194);
    expect(xywh(L.opp.charArea!)).toEqual([140, 190, 710, 114]);
    expect(xywh(L.mid)).toEqual([16, 306, 928, 36]);
    expect(L.me.chars[0]!.y).toBe(348);
    expect(xywh(L.me.life)).toEqual([16, 348, 84, 218]);
    expect(xywh(L.me.leader)).toEqual([427, 460, 106, 106]);
    expect(xywh(L.me.stage)).toEqual([569, 460, 106, 106]);
    expect(xywh(L.me.deck)).toEqual([864, 460, 76, 106]);
    // Your cost row is a card high: DON!! cards are the size of every other card (2026-12-02).
    expect(xywh(L.me.cost)).toEqual([106, 572, 748, 106]);
    expect(L.token).toEqual(L.card);
    expect(L.me.pile).toEqual({ w: 76, h: 106 });
    expect(xywh(L.me.donDeck)).toEqual([20, 572, 76, 106]);
    expect(xywh(L.me.trash)).toEqual([864, 572, 76, 106]);
    // The hand peeks at 0.3 of a card.
    expect(xywh(L.hand)).toEqual([106, 684, 748, 32]);
    // The rail is revision 2's, unchanged.
    expect(L.rail).toMatchObject({ x: 960, w: 320, head: 44, notice: 32 });
    expect(L.rail.decision).toEqual({ top: 472, parts: [36, 148, 64] });
    expect(L.rail.tall).toEqual({ top: 200, parts: [36, 420, 64] });
    expect(xywh(L.dock)).toEqual([872, 80, 400, 384]);
    expect(xywh(L.dockAlt)).toEqual([16, 34, 400, 384]);
    expect(L.mulligan.card).toEqual({ w: 87, h: 122 });
    expect(L.mulligan.y + L.mulligan.card.h).toBeLessThanOrEqual(460 - 4);
  });

  it('reproduces the 1920×1080 table', () => {
    const L = computeLayout(1920, 1080);
    expect(L.density).toBe('roomy');
    expect(L.arrangement).toBe('playmat');
    expect(L.card).toEqual({ w: 112, h: 156 });
    expect(L.tagGutter).toBe(44);
    expect(L.axis).toBe(760);
    expect(xywh(L.oppId)).toEqual([154, 0, 428, 40]);
    expect(xywh(L.oppHand)).toEqual([592, 0, 704, 40]);
    expect(xywh(L.opp.donDeck)).toEqual([44, 0, 80, 112]);
    expect(xywh(L.opp.cost)).toEqual([154, 50, 1212, 62]);
    expect(xywh(L.opp.life)).toEqual([24, 122, 120, 322]);
    expect(xywh(L.opp.leader)).toEqual([682, 122, 156, 156]);
    expect(xywh(L.opp.stage)).toEqual([892, 122, 156, 156]);
    expect(xywh(L.opp.deck)).toEqual([1380, 122, 112, 156]);
    expect(xywh(L.opp.trash)).toEqual([1396, 0, 80, 112]);
    expect(L.opp.chars.map((c) => c.x)).toEqual([262, 472, 682, 892, 1102]);
    expect(xywh(L.mid)).toEqual([24, 454, 1472, 52]);
    expect(L.me.chars[0]!.y).toBe(516);
    expect(xywh(L.me.leader)).toEqual([682, 682, 156, 156]);
    expect(xywh(L.me.cost)).toEqual([154, 848, 1212, 156]);
    expect(xywh(L.me.trash)).toEqual([1380, 848, 112, 156]);
    expect(xywh(L.hand)).toEqual([154, 1014, 1212, 47]);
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
    expect(a.card).toEqual({ w: 78, h: 109 });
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

describe('board layout on iPads (2026-12-07)', () => {
  it('every iPad in landscape, in Safari and full screen, gets the board', () => {
    for (const [w, h] of [
      [1133, 674], // mini, Safari
      [1133, 744], // mini, Home Screen
      [1180, 750], // iPad (A16)
      [1210, 764], // Air and Pro 11
      [1210, 834],
      [1376, 962], // Pro 13
    ] as const)
      expect(computeLayout(w, h).supported, `${w}×${h}`).toBe(true);
  });

  it('a window taller than wide shrinks the cards to fit the width instead of failing', () => {
    // A 13-inch iPad in portrait (1032 wide) is wider than the board's floor.
    const L = computeLayout(1032, 1300);
    expect(L.supported).toBe(true);
    expect(L.card.w).toBeGreaterThanOrEqual(76);
    // The 1024-wide page a narrower iPad is laid out at in portrait (Game.tsx, the portrait fit).
    expect(computeLayout(1024, 1400).supported).toBe(true);
    // Under the floor it is still honest: 834 px of width is not enough.
    expect(computeLayout(834, 1140).supported).toBe(false);
  });

  it('the tall-window shrink leaves the desktop sizes as they were', () => {
    expect(computeLayout(1280, 720).card).toEqual({ w: 76, h: 106 });
    expect(computeLayout(1920, 1080).supported).toBe(true);
  });
  describe('the stacked portrait board (§6.4, 2026-12-08)', () => {
    // Pro 13 and Air 13 in Safari, and the 1024-wide page the 11-inch iPads, the A16 and the mini
    // are laid out at in portrait (the portrait fit scales it to the screen).
    const sizes = [
      [1032, 1290],
      [1024, 1290],
      [1032, 1376],
      [1024, 1375],
      [1024, 1459],
    ] as const;

    it('puts the playmat across the whole width and the rail below it', () => {
      for (const [w, h] of sizes) {
        const L = computeLayout(w, h);
        const at = `${w}×${h}`;
        expect(L.supported, at).toBe(true);
        expect(L.arrangement, at).toBe('playmat');
        expect(L.rail.stacked, at).toBe(true);
        expect(L.boardW, at).toBe(w);
        expect(L.pageH, at).toBe(h);
        expect(L.rail.y, at).toBe(L.H);
        expect(L.rail.y + L.rail.h, at).toBe(h);
        expect(L.rail.h, at).toBeGreaterThanOrEqual(STACKED_RAIL_MIN);
        // Bigger cards than the 11-inch iPad gets in landscape (86).
        expect(L.card.w, at).toBeGreaterThanOrEqual(84);
        // The log and the decision panel side by side, each wide enough for the rail's content.
        expect(L.rail.logW + L.rail.decW, at).toBe(w);
        expect(L.rail.decW, at).toBeGreaterThanOrEqual(320);
        expect(L.rail.logW, at).toBeGreaterThanOrEqual(320);
      }
    });

    it('keeps every zone on the board and the preview in the log column', () => {
      for (const [w, h] of sizes) {
        const L = computeLayout(w, h);
        const inside = (r: Rect) =>
          r.x >= 0 && r.x + r.w <= L.boardW && r.y >= 0 && r.y + r.h <= L.H;
        for (const side of [L.me, L.opp])
          for (const z of [side.leader, side.deck, side.cost, side.life, ...side.chars])
            expect(inside(z), `${w}×${h}`).toBe(true);
        // The hand peeks at the board's bottom edge, above the rail.
        expect(L.hand.y + L.hand.h).toBeLessThanOrEqual(L.H);
        expect(L.dock.y).toBeGreaterThan(L.rail.y);
        expect(L.dock.x + L.dock.w).toBeLessThanOrEqual(L.rail.logW);
        expect(L.dock.y + L.dock.h).toBeLessThanOrEqual(h);
        // A tall decision is beside the log, so the preview keeps its place there.
        expect(placeDock(L, [], true)).toEqual(L.dock);
      }
    });

    it('leaves landscape windows and short portrait ones side by side', () => {
      for (const [w, h] of [
        [1280, 720],
        [1920, 1080],
        [1024, 690],
        [1180, 740],
      ] as const)
        expect(computeLayout(w, h).rail.stacked, `${w}×${h}`).toBe(false);
      // Too short to stack at legible card size: the side-by-side board, as before.
      const L = computeLayout(1024, 1100);
      expect(L.rail.stacked).toBe(false);
      expect(L.supported).toBe(true);
      expect(L.pageH).toBe(L.H);
    });
  });
});
