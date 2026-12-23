/** Where the mat puts each question (src/play/mat/place.ts): every kind has a place. */
import { describe, expect, it } from 'vitest';
import {
  besideSpot,
  centreSpot,
  LIFTED,
  MARKS,
  matDock,
  placeFor,
  resultSpot,
  SIGNS,
} from '../src/play/mat/place.ts';
import { layoutOnMat } from '../src/play/board/matLayout.ts';
import { holdPlace, seen } from '../src/play/mat/MatHold.tsx';
import type { G } from '../src/play/game/ui.ts';

type Kind =
  | 'main'
  | 'block'
  | 'counter'
  | 'trigger'
  | 'choose'
  | 'order'
  | 'optional'
  | 'mulligan'
  | 'chooseFirst';

/** Only what `placeFor` reads. */
function state({
  kind = 'main',
  mine = true,
  ui = 'idle',
  revealed = true,
  battle = false,
  over = null,
  newHand = false,
  looked = 0,
  option = false,
  source,
}: {
  kind?: Kind;
  mine?: boolean;
  ui?: string;
  revealed?: boolean;
  battle?: boolean;
  over?: object | null;
  newHand?: boolean;
  looked?: number;
  option?: boolean;
  source?: string;
} = {}): G {
  return {
    view: {
      result: over,
      battle: battle ? { attacker: 'a', target: 'b' } : null,
      decision: { kind, source: source ? { handle: source } : undefined },
    },
    ctl: { newHand, revealed: () => revealed },
    mine,
    ui: { kind: ui },
    legal: {
      kind: mine ? kind : null,
      picks: new Map(option ? [['x', { choice: { option: '0' } }]] : [['c', { choice: 'c' }]]),
    },
    looked: Array.from({ length: looked }, (_, i) => ({ handle: `l${i}` })),
    cardOf: (h: string) =>
      h === 'char' ? { zone: 'characters' } : h === 'event' ? { zone: 'trash' } : undefined,
  } as unknown as G;
}

describe('placeFor', () => {
  it.each([
    ['the result', state({ over: { winner: 'p1' } }), 'centre'],
    ['a draw', state({ over: { draw: 'bothLost' } }), 'centre'],
    [
      'the result of a battle',
      state({ over: { winner: 'p2' }, mine: false, battle: true }),
      'centre',
    ],
    ['a new hand', state({ newHand: true }), 'centre'],
    ['who goes first', state({ kind: 'chooseFirst' }), 'centre'],
    ['the mulligan', state({ kind: 'mulligan' }), 'centre'],
    ['the Main phase', state(), 'plate'],
    ['a selected card', state({ ui: 'selected' }), 'plate'],
    ['aiming an attack', state({ ui: 'target' }), 'plate'],
    ['giving DON!!', state({ ui: 'don' }), 'plate'],
    ['how many DON!!', state({ ui: 'count' }), 'plate'],
    ['an attack to confirm', state({ ui: 'confirm' }), 'beside'],
    ['a block', state({ kind: 'block', battle: true }), 'beside'],
    ['a Counter', state({ kind: 'counter', battle: true }), 'beside'],
    ['the opponent’s defense', state({ mine: false, battle: true }), 'beside'],
    ['the opponent’s turn', state({ mine: false }), 'plate'],
    ['a Life card', state({ kind: 'trigger', battle: true }), 'sheet'],
    ['a hidden Life card', state({ kind: 'trigger', battle: true, revealed: false }), 'centre'],
    ['a search', state({ kind: 'choose', looked: 5 }), 'sheet'],
    ['an order', state({ kind: 'order', looked: 3 }), 'sheet'],
    ['using what was looked at', state({ kind: 'optional', looked: 1 }), 'sheet'],
    ['a named option', state({ kind: 'choose', option: true, source: 'char' }), 'centre'],
    ['a target for a card on the board', state({ kind: 'choose', source: 'char' }), 'beside'],
    ['a target for an Event', state({ kind: 'choose', source: 'event' }), 'centre'],
    ['the sixth Character', state({ kind: 'choose' }), 'centre'],
    ['an optional effect', state({ kind: 'optional', source: 'char' }), 'beside'],
    ['the order of effects', state({ kind: 'order' }), 'centre'],
  ])('%s', (_what, g, place) => expect(placeFor(g)).toBe(place));
});

describe('a spot for a floating box', () => {
  type Box = { x: number; y: number; w: number; h: number };
  type Q = Omit<
    Parameters<typeof besideSpot>[0],
    'at' | 'hard' | 'busy' | 'soft' | 'moving' | 'board' | 'rects'
  > & {
    at: Box;
    /** On the cards of the hand, and elsewhere on the board. */
    marks?: Box[];
    signs?: Box[];
    /** The hand card under the finger: also one of the busy. */
    lifted?: Box[];
    /** Hand cards on their way up or down: also among the busy. */
    moving?: Box[];
    hard: Box[];
    busy: Box[];
    soft: Box[];
    shrinks: boolean;
  };
  // The board is not at the page's corner.
  const page = (b: Box) => ({ x: b.x + 30, y: b.y + 20, width: b.w, height: b.h }) as DOMRect;
  const on =
    (find: typeof besideSpot) =>
    ({ at, hard, busy, soft, marks = [], signs = [], lifted = [], moving = [], ...q }: Q) =>
      find({
        ...q,
        rects: (sel) =>
          (sel === MARKS ? marks : sel === SIGNS ? signs : sel === LIFTED ? lifted : []).map(page),
        board: page({ x: 0, y: 0, w: 1000, h: 800 }),
        at: page(at),
        hard: hard.map(page),
        busy: busy.map(page),
        soft: soft.map(page),
        moving: moving.map(page),
      });
  const beside = on(besideSpot);
  const centre = on(centreSpot);
  const result = on(resultSpot);
  const at = { x: 400, y: 500, w: 100, h: 140 };
  const base = {
    w: 300,
    h: 200,
    at,
    hard: [],
    busy: [],
    soft: [],
    bounds: { w: 1000, h: 800 },
    keep: null,
    settling: false,
    shrinks: true,
  };
  const over = (s: { left: number; top: number; maxH?: number } | null, b: Box) =>
    s!.left < b.x + b.w &&
    b.x < s!.left + base.w &&
    s!.top < b.y + b.h &&
    b.y < s!.top + (s!.maxH ?? base.h);

  it('touches the card’s side, not over it', () => {
    const s = beside(base);
    expect(over(s, at)).toBe(false);
    const dx = Math.max(at.x - s.left - base.w, s.left - at.x - at.w, 0);
    const dy = Math.max(at.y - s.top - base.h, s.top - at.y - at.h, 0);
    expect(Math.hypot(dx, dy)).toBeLessThanOrEqual(12);
  });

  it('goes over a card when nothing is clear, never over a battle card or a button', () => {
    const hard = [{ x: 0, y: 700, w: 1000, h: 100 }];
    const busy = [{ x: 0, y: 0, w: 1000, h: 700 }];
    const s = beside({ ...base, hard, busy });
    expect(over(s, at)).toBe(false);
    expect(over(s, hard[0]!)).toBe(false);
  });

  it('gets lower over the cards before it covers a battle card or a button', () => {
    // Whole, it fits in no gap between them.
    const hard = [
      { x: 0, y: 0, w: 1000, h: 100 },
      { x: 0, y: 330, w: 1000, h: 470 },
    ];
    const busy = [{ x: 0, y: 0, w: 1000, h: 800 }];
    const s = beside({ ...base, h: 260, hard, busy });
    expect(s.maxH).toBeGreaterThanOrEqual(200);
    for (const b of hard) expect(over(s, b)).toBe(false);
    // Near its card and a little lower, not whole at the far end.
    const far = [
      { x: 0, y: 700, w: 1000, h: 100 },
      { x: 0, y: 260, w: 1000, h: 150 },
    ];
    const top = { x: 400, y: 262, w: 100, h: 140 };
    const near = beside({ ...base, at: top, h: 260, hard: far, busy });
    expect(near.top + near.maxH!).toBeLessThanOrEqual(260);
    // When there is no such gap at all it is as it was, whole at the top.
    const none = beside({ ...base, h: 260, hard: busy, busy });
    expect(none).toEqual({ left: 350, top: 4 });
  });

  it.each([
    ['beside', beside],
    ['over the midline', centre],
  ])('is whole, or over a card, when it cannot be made lower: %s', (_, find) => {
    // 210 high is the most room there is above the cards; with buttons too, there is none.
    const busy = [{ x: 0, y: 214, w: 1000, h: 586 }];
    const hard = [
      { x: 0, y: 0, w: 1000, h: 100 },
      { x: 0, y: 330, w: 1000, h: 470 },
    ];
    for (const q of [{ busy }, { busy: [{ x: 0, y: 0, w: 1000, h: 800 }], hard }]) {
      expect(find({ ...base, ...q, h: 260 }).maxH).toBeDefined();
      expect(find({ ...base, ...q, h: 260, shrinks: false }).maxH).toBeUndefined();
    }
  });

  it('over the midline, moves aside for a face-up card nobody taps', () => {
    // The opponent's Leader, with the midline under it: 150 between them, and the box is 200 high.
    const mid = { x: 0, y: 400, w: 1000, h: 40 };
    const leader = { x: 450, y: 110, w: 100, h: 140 };
    const s = centre({ ...base, at: mid, soft: [leader] });
    expect(over(s, leader)).toBe(false);
    expect(s.top + base.h).toBeLessThanOrEqual(mid.y);
    // No further than it must.
    expect(Math.abs(s.left + base.w / 2 - 500)).toBeLessThan(base.w / 2 + 50 + 16);
  });

  it('gets lower before it covers a card', () => {
    // 210 high is the most room there is above the cards.
    const busy = [{ x: 0, y: 214, w: 1000, h: 586 }];
    const s = beside({ ...base, h: 260, busy });
    expect(s.maxH).toBeLessThan(260);
    expect(over(s, busy[0]!)).toBe(false);
  });

  it('is whole a little further away before it gets lower beside the card', () => {
    // Left of the card there is room for 230; whole, only at the far edge.
    const far = { x: 800, y: 500, w: 100, h: 140 };
    const busy = [
      { x: 320, y: 0, w: 680, h: 450 },
      { x: 320, y: 680, w: 680, h: 120 },
      { x: 320, y: 450, w: 130, h: 230 },
    ];
    const s = beside({ ...base, at: far, h: 240, busy });
    expect(s.maxH).toBeUndefined();
    expect(s.left + base.w).toBeLessThanOrEqual(320);
  });

  it('keeps its place, unless it now covers what it must not', () => {
    const keep = { left: 10, top: 10 };
    expect(beside({ ...base, keep })).toBe(keep);
    const hard = [{ x: 0, y: 0, w: 50, h: 50 }];
    expect(beside({ ...base, keep, hard })).not.toBe(keep);
  });

  it('leaves a place that is outside the window since it was turned, a shortened box too', () => {
    const bounds = { w: 700, h: 800 };
    for (const keep of [
      { left: 560, top: 10 },
      { left: 560, top: 10, maxH: 150 },
      { left: 10, top: 700, maxH: 150 },
    ]) {
      const s = beside({ ...base, bounds, keep });
      expect(s).not.toBe(keep);
      expect(s.left + base.w).toBeLessThanOrEqual(bounds.w);
      expect(s.top + (s.maxH ?? base.h)).toBeLessThanOrEqual(bounds.h);
    }
    // Inside, a shortened box holds still.
    const keep = { left: 10, top: 10, maxH: 150 };
    expect(beside({ ...base, bounds, keep })).toBe(keep);
  });

  it('stays off the status bar and the home indicator, wherever that leaves it', () => {
    // As a window of 1000 x 800 with 24 px at the top and 20 at the bottom.
    const bounds = { x: 0, y: 24, w: 1000, h: 756 };
    const inside = (s: { top: number; maxH?: number }) =>
      s.top >= 24 && s.top + (s.maxH ?? base.h) <= 780;
    const high = { x: 400, y: 26, w: 100, h: 140 };
    const low = { x: 400, y: 640, w: 100, h: 140 };
    for (const at of [high, low]) {
      expect(inside(beside({ ...base, at, bounds }))).toBe(true);
      // Nowhere clear: still inside.
      const busy = [{ x: 0, y: 0, w: 1000, h: 800 }];
      expect(inside(beside({ ...base, at, bounds, busy }))).toBe(true);
      const hard = busy;
      expect(inside(beside({ ...base, at, bounds, hard }))).toBe(true);
    }
    for (const top of [4, 590]) {
      const keep = { left: 10, top };
      expect(beside({ ...base, bounds, keep })).not.toBe(keep);
    }
  });

  /** Where it goes with nothing to avoid, and a mark there. */
  const usual = beside(base);
  const mark = { x: usual.left + 20, y: usual.top + 20, w: 30, h: 14 };

  it('avoids a mark on a card, or a sign on the board, while a clear place exists', () => {
    expect(over(beside({ ...base, marks: [mark] }), mark)).toBe(false);
    expect(over(beside({ ...base, signs: [mark] }), mark)).toBe(false);
  });

  it('keeps the marks clear when it cannot also leave the signs clear', () => {
    // Room at the left, over the sign, or at the right, over the marks.
    const busy = [{ x: 330, y: 0, w: 340, h: 800 }];
    const signs = [{ x: 0, y: 0, w: 330, h: 800 }];
    const marks = [{ x: 670, y: 0, w: 330, h: 800 }];
    expect(over(beside({ ...base, busy, signs, marks }), marks[0]!)).toBe(false);
    expect(over(beside({ ...base, busy, signs: marks, marks: signs }), signs[0]!)).toBe(false);
  });

  it('covers a mark before it covers a card or gets lower', () => {
    // Whole, it fits only over the marks.
    const busy = [{ x: 0, y: 214, w: 1000, h: 586 }];
    const marks = [{ x: 0, y: 200, w: 1000, h: 14 }];
    const s = beside({ ...base, busy, marks });
    expect(s.maxH).toBeUndefined();
    expect(over(s, busy[0]!)).toBe(false);
  });

  it('leaves room for a card of the hand to rise, where there is room', () => {
    const marks = [{ x: 0, y: 600, w: 1000, h: 14 }];
    const low = { ...base, at: { x: 400, y: 380, w: 100, h: 200 } };
    const s = beside({ ...low, marks });
    expect(s.top + base.h).toBeLessThanOrEqual(600 - 36);
  });

  it('leaves its place for a clear one when a mark comes up under it, else holds still', () => {
    const keep = { left: 10, top: 10 };
    const under = { x: 100, y: 100, w: 30, h: 14 };
    expect(over(beside({ ...base, keep, marks: [under] }), under)).toBe(false);
    // A card on its way up passes under it: it does not jump there and back.
    expect(beside({ ...base, keep, marks: [under], settling: true })).toBe(keep);
    const everywhere = [{ x: 0, y: 0, w: 1000, h: 800 }];
    expect(beside({ ...base, keep, marks: everywhere })).toBe(keep);
  });

  it('holds still while the card under the finger is lifted into it, not when one stays there', () => {
    const keep = { left: 10, top: 10 };
    const card = { x: 100, y: 180, w: 80, h: 120 };
    expect(beside({ ...base, keep, busy: [card], lifted: [card] })).toBe(keep);
    expect(over(beside({ ...base, keep, busy: [card] }), card)).toBe(false);
    expect(over(beside({ ...base, busy: [card], lifted: [card] }), card)).toBe(false);
  });

  it('holds still while a card the finger has left slides back down through it', () => {
    const keep = { left: 10, top: 10 };
    const card = { x: 100, y: 180, w: 80, h: 120 };
    const mark = { x: 110, y: 165, w: 60, h: 18 };
    const q = { ...base, keep, busy: [card], marks: [mark] };
    expect(beside({ ...q, moving: [card] })).toBe(keep);
    // It stops there: now the box makes way.
    expect(over(beside(q), card)).toBe(false);
  });

  it('at the midline: over the opponent’s side when there is room', () => {
    const mid = { x: 0, y: 400, w: 1000, h: 50 };
    const s = centre({ ...base, at: mid });
    expect(s.top + base.h).toBeLessThanOrEqual(400);
    expect(Math.abs(s.left + base.w / 2 - 500)).toBeLessThan(12);
  });

  it('the result: in the middle, whatever cards are there and wherever the last prompt was', () => {
    const mid = { x: 0, y: 400, w: 1000, h: 50 };
    const cards = [{ x: 380, y: 200, w: 240, h: 180 }];
    const keep = { left: 10, top: 10 };
    const s = result({ ...base, at: mid, busy: cards, soft: cards, keep });
    expect(Math.abs(s.left + base.w / 2 - 500)).toBeLessThan(12);
  });
});

const box = (x: number, y: number, width: number, height: number) =>
  ({ x, y, width, height, right: x + width, bottom: y + height }) as DOMRect;
const covers = (a: { x: number; y: number; w: number; h: number }, b: DOMRect) =>
  a.x < b.right && b.x < a.x + a.w && a.y < b.bottom && b.y < a.y + a.h;
const NO_EDGE = { top: 0, right: 0, bottom: 0, left: 0 };

describe('the card preview on the mat', () => {
  const sizes = [
    [1180, 820],
    [1024, 1473],
  ] as const;
  it.each(sizes)('%i×%i: covers neither the prompt nor its card', (W, H) => {
    const L = layoutOnMat(W, H, NO_EDGE);
    const { plate } = L.mat!;
    const card = box(L.opp.leader.x, L.opp.leader.y, L.card.w, L.card.h);
    const { w } = matDock(L.mat!, card);
    // A prompt at either end of the opponent's side, and one across the middle of it.
    for (const at of [
      box(W - 390, 120, 380, plate.y - 130),
      box(10, 120, 380, plate.y - 130),
      box(W / 2 - 280, 120, 560, plate.y - 130),
    ]) {
      const r = matDock(L.mat!, card, false, at);
      expect(covers(r, at)).toBe(false);
      expect(covers(r, card)).toBe(false);
      expect(r.w).toBe(w);
      expect(r.h).toBeGreaterThan(200);
      expect(r.y + r.h).toBeLessThanOrEqual(H);
    }
  });

  it.each(sizes)('%i×%i: with no prompt it is where it was: over the opponent’s side', (W, H) => {
    const L = layoutOnMat(W, H, NO_EDGE);
    const m = L.mat!;
    const left = matDock(m, box(W - 200, 500, 100, 140));
    const right = matDock(m, box(100, 500, 100, 140));
    expect(left.x).toBe(m.hold.x);
    expect(right.x + right.w).toBe(m.hold.x + m.hold.w);
    for (const r of [left, right]) expect(r.y + r.h).toBeLessThan(m.plate.y);
    // Watch's drawer is at the right.
    expect(matDock(m, box(100, 500, 100, 140), true).x).toBe(m.hold.x);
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
