/** Where the mat puts each question (src/play/mat/place.ts): every kind has a place. */
import { describe, expect, it } from 'vitest';
import { besideSpot, centreSpot, placeFor, resultSpot } from '../src/play/mat/place.ts';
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
  type Q = Omit<Parameters<typeof besideSpot>[0], 'at' | 'hard' | 'busy' | 'soft' | 'board'> & {
    at: Box;
    hard: Box[];
    busy: Box[];
    soft: Box[];
  };
  // The board is not at the page's corner.
  const page = (b: Box) => ({ x: b.x + 30, y: b.y + 20, width: b.w, height: b.h }) as DOMRect;
  const on =
    (find: typeof besideSpot) =>
    ({ at, hard, busy, soft, ...q }: Q) =>
      find({
        ...q,
        board: page({ x: 0, y: 0, w: 1000, h: 800 }),
        at: page(at),
        hard: hard.map(page),
        busy: busy.map(page),
        soft: soft.map(page),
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
