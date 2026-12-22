/**
 * `GameSetup.entropy`: server games whose shuffles and ids cannot be worked out from what a player
 * sees (friend play). Without it nothing changes; the goldens and saved records cover that.
 */
import { describe, expect, it } from 'vitest';
import {
  appendAction,
  autoSkip,
  createGame,
  determinize,
  IllegalAction,
  InvalidSetup,
  legalActions,
  project,
  projectEvents,
  projectForSearch,
  reduce,
  replay,
  seedRng,
  startRecord,
  summaryHash,
  verifyReplay,
  type Action,
  type GameEvent,
  type GameSetup,
  type GameState,
  type PlayerId,
} from '../../src/index.ts';
import { canSee } from '../../src/project.ts';
import { gameInt, seedStreams } from '../../src/rng.ts';
import { internals } from '../../src/testing.ts';
import { cards } from '../fixtures/index.ts';
import { metaDecks, standardDecksFor } from '../support/decks.ts';
import { pickAction } from '../support/random-game.ts';
import { entropyFor } from '../support/seed.ts';

const PLAYERS: PlayerId[] = ['p1', 'p2'];
const A = entropyFor(1);
const B = entropyFor(2);

function setupOf(seed: number, entropy?: string): Omit<GameSetup, 'cards'> {
  const [a, b] = metaDecks();
  return {
    seed,
    decks: { p1: { leader: a!.leader, main: a!.main }, p2: { leader: b!.leader, main: b!.main } },
    ...(entropy === undefined ? {} : { entropy }),
  };
}
const start = (seed: number, entropy?: string) =>
  createGame({ ...setupOf(seed, entropy), cards: cards() });

/** Random legal play; `each` sees every state with the events that led to it. */
function play(
  g: GameState,
  steps: number,
  each?: (s: GameState, events: GameEvent[], action: Action) => void,
): GameState {
  let rng = seedRng(99);
  for (let i = 0; i < steps; i++) {
    const legal = legalActions(g);
    if (legal.every((a) => a.type === 'concede')) break;
    let action: Action;
    [action, rng] = pickAction(legal, rng);
    const r = reduce(g, action);
    g = r.state;
    each?.(g, r.events, action);
  }
  return g;
}

const deckOrder = (g: GameState, p: PlayerId): string[] => {
  const s = internals(g);
  return [...s.players[p].hand, ...s.players[p].life, ...s.players[p].deck].map(
    (id) => s.cards[id]!.card,
  );
};
const handles = (g: GameState): string[] => project(g, 'p1').zones.p1.hand.map((c) => c.handle);

describe('GameSetup.entropy', () => {
  it('the same entropy gives the same game, whatever the seed', () => {
    const a = start(1, A);
    const b = start(1, A);
    const c = start(77777, A);
    expect(JSON.stringify(b)).toBe(JSON.stringify(a));
    expect(JSON.stringify(c)).toBe(JSON.stringify(a));
    expect(JSON.stringify(play(c.state, 60))).toBe(JSON.stringify(play(a.state, 60)));
  });

  it('with the same seed, other entropy (or none) gives other deck orders, ids and handles', () => {
    const [a, b, none] = [start(1, A).state, start(1, B).state, start(1).state];
    for (const [x, y] of [
      [a, b],
      [a, none],
    ] as const) {
      for (const p of PLAYERS) expect(deckOrder(x, p)).not.toEqual(deckOrder(y, p));
      const ids = new Set(Object.keys(internals(x).cards));
      expect(Object.keys(internals(y).cards).filter((id) => ids.has(id))).toEqual([]);
      const hx = new Set(handles(x));
      expect(handles(y).filter((h) => hx.has(h))).toEqual([]);
    }
  });

  it('without entropy the streams are the plain 32-bit numbers', () => {
    const s = internals(start(5).state);
    expect(typeof s.rng).toBe('number');
    expect(typeof s.idRng).toBe('number');
  });

  it.each([
    ['empty', ''],
    ['31 digits', A.slice(1)],
    ['33 digits', A + '0'],
    ['upper case', 'ABCDEF' + A.slice(6)],
    ['not hex', 'g' + A.slice(1)],
    ['a trailing newline', A + '\n'],
    ['a number', 12345],
    ['null', null],
  ])('refuses %s, and the error does not repeat it', (_name, bad) => {
    let error: unknown;
    try {
      start(1, bad as string);
    } catch (e) {
      error = e;
    }
    expect(error).toBeInstanceOf(InvalidSetup);
    if (bad) expect((error as Error).message).not.toContain(String(bad).trim());
  });

  it('a record round-trips to the same state and hash', () => {
    const setup = setupOf(3, A);
    const first = createGame({ ...setup, cards: cards() });
    let rec = startRecord({ setup }, first.state);
    const end = play(first.state, 150, (s, _e, a) => (rec = appendAction(rec, a, s)));
    const saved = JSON.parse(JSON.stringify(rec)) as typeof rec;
    const again = replay(saved, cards()).state;
    expect(JSON.stringify(again)).toBe(JSON.stringify(end));
    expect(summaryHash(again)).toBe(summaryHash(end));
    expect(verifyReplay(saved, cards())).toMatchObject({ ok: true, finalChecked: true });
  });

  it('the state stays plain JSON: a copy plays on identically, and the hash covers the stream', () => {
    const mid = play(start(3, A).state, 40);
    const copy = JSON.parse(JSON.stringify(mid)) as GameState;
    expect(JSON.stringify(play(copy, 60))).toBe(JSON.stringify(play(mid, 60)));
    const s = internals(mid);
    const moved = { ...s, rng: gameInt(s.rng, 2)[1] } as unknown as GameState;
    expect(summaryHash(moved)).not.toBe(summaryHash(mid));
    const rekeyed = { ...s, rng: seedStreams(0, B).rng } as unknown as GameState;
    expect(summaryHash(rekeyed)).not.toBe(summaryHash(mid));
  });

  it('nothing projected, and no error, holds the entropy, a stream or a raw id', () => {
    let checked = 0;
    const g0 = start(424242, A);
    const clean = (what: string, v: unknown, s: GameState): void => {
      const text = typeof v === 'string' ? v : JSON.stringify(v);
      const { rng, idRng, cards: table } = internals(s);
      expect(text.includes(A), `${what}: entropy`).toBe(false);
      for (const stream of [rng, idRng])
        expect(text.includes(JSON.stringify(stream)), `${what}: stream`).toBe(false);
      expect(text.includes(summaryHash(s)), `${what}: state hash`).toBe(false);
      expect(
        Object.keys(table).filter((id) => text.includes(id)),
        `${what}: raw ids`,
      ).toEqual([]);
      checked++;
    };
    const look = (s: GameState, events: GameEvent[]): void => {
      for (const p of PLAYERS) {
        clean('view', project(s, p), s);
        const search = projectForSearch(s, p);
        clean('search view', search, s);
        expect(search.skeleton.state).toMatchObject({ rng: 0, idRng: 0 });
        clean('events', projectEvents(events, p), s);
      }
      try {
        reduce(s, { type: 'playCard', card: 'nothing', player: 'p1' });
        expect.unreachable();
      } catch (e) {
        expect(e).toBeInstanceOf(IllegalAction);
        clean('error', `${String(e)} ${JSON.stringify(e)}`, s);
      }
    };
    look(g0.state, g0.events);
    const end = play(g0.state, 200, look);
    expect(internals(end).turn).toBeGreaterThan(3);
    expect(checked).toBeGreaterThan(700);
  });

  it('a determinized entropy game is a playable plain-seed state', () => {
    let done = 0;
    play(start(1, A).state, 120, (s) => {
      const d = internals(s).decision;
      if (d?.kind !== 'main') return;
      const view = projectForSearch(s, d.player);
      if (view.skeleton.opaque) return;
      const fill = Object.fromEntries(
        Object.values(view.skeleton.hidden).map((pos) => [pos, 'OP02-060']),
      );
      const det = determinize(view, fill, cards(), 7);
      expect(typeof internals(det).rng).toBe('number');
      expect(typeof internals(det).idRng).toBe('number');
      play(det, 10);
      done++;
    });
    expect(done).toBeGreaterThan(5);
  });
});

describe('the wide streams', () => {
  it('the two streams of one key differ, and neither state changes when read', () => {
    const { rng, idRng } = seedStreams(0, A);
    const before = JSON.stringify(rng);
    const draw = (r: typeof rng): number[] =>
      Array.from({ length: 40 }, () => {
        let v: number;
        [v, r] = gameInt(r, 1_000_000);
        return v;
      });
    expect(draw(rng)).toEqual(draw(rng));
    expect(draw(rng)).not.toEqual(draw(idRng));
    expect(new Set(draw(rng)).size).toBeGreaterThan(35);
    expect(JSON.stringify(rng)).toBe(before);
  });

  // Pinned: a saved server game replays only while these draws stay the same. The numbers come from
  // a separate ChaCha20 (Python); 20 draws cross from the first block into the second.
  it('the first draws of each stream of one key are fixed', () => {
    const { rng, idRng } = seedStreams(0, A);
    const draw = (r: typeof rng): number[] =>
      Array.from({ length: 20 }, () => {
        let v: number;
        [v, r] = gameInt(r, 1_000_000);
        return v;
      });
    expect(draw(rng)).toEqual([
      510569, 90925, 383227, 791298, 810761, 337490, 900308, 987197, 468879, 221695, 132087, 896176,
      908950, 595455, 457225, 917450, 637347, 119468, 580797, 14570,
    ]);
    expect(draw(idRng)).toEqual([
      345233, 297743, 175930, 217356, 951901, 552283, 351489, 737148, 991156, 139049, 130481, 77564,
      495708, 653083, 573076, 234368, 909320, 823166, 481378, 842313,
    ]);
  });

  it('keeps the whole key, never a digest of it', () => {
    expect(JSON.stringify(seedStreams(0, A).rng)).toContain(A);
  });

  it('draws are uniform', () => {
    let r = seedStreams(0, A).rng;
    const n = 36;
    const counts = new Array<number>(n).fill(0);
    for (let i = 0; i < 36_000; i++) {
      let v: number;
      [v, r] = gameInt(r, n);
      counts[v]!++;
    }
    // Chi-squared, 35 degrees of freedom: 80 is far past p = 0.0001. The draws are fixed.
    expect(counts.reduce((x, c) => x + (c - 1000) ** 2 / 1000, 0)).toBeLessThan(80);
  });
});

// Found by the server's leak property (server/test/leaks.test.ts), which plays each game against a
// twin with other hidden cards. Other games keep what they did: the goldens and saved records.
describe('what a server game must not tell', () => {
  type Decks = GameSetup['decks'];
  /** Server games between these decks: every step of random play. */
  function* steps(decks: Decks, seeds: number) {
    for (let seed = 1; seed <= seeds; seed++) {
      let g = createGame({ seed, entropy: entropyFor(seed), decks, cards: cards() }).state;
      let rng = seedRng(seed);
      for (;;) {
        const legal = legalActions(g);
        if (legal.every((a) => a.type === 'concede')) break;
        let action: Action;
        [action, rng] = pickAction(legal, rng);
        const before = g;
        g = reduce(g, action).state;
        yield { before, action, after: g };
      }
    }
  }

  it('that every eligible card was picked: an "up to N" choice of hidden cards then waits for `done`', () => {
    const all = metaDecks();
    const decks = { p1: all[0]!, p2: all.find((x) => x.main.includes('OP15-101'))! };
    let met = 0;
    for (const { before, action, after } of steps(decks, 120)) {
      const dec = internals(after).decision;
      if (!dec?.asksOn || dec.picked?.length || !dec.candidates?.length) continue;
      met++;
      const pickAll = (g: GameState): GameState =>
        dec.candidates!.reduce(
          (s, choice) => reduce(s, { type: 'pick', choice, player: dec.player }).state,
          g,
        );
      const done = pickAll(after);
      expect(internals(done).decision).toMatchObject({ kind: 'choose', player: dec.player });
      const left = legalActions(done).filter((a) => a.type !== 'concede');
      expect(left).toEqual([{ type: 'done', player: dec.player }]);
      expect(autoSkip(done, { observedByOtherHuman: true })).toBeNull();
      // In any other game the last pick still ends it.
      const plain = { ...internals(before), rng: 1, idRng: 1 } as unknown as GameState;
      const asked = reduce(plain, action).state;
      expect(internals(asked).decision).not.toHaveProperty('asksOn');
      expect(internals(pickAll(asked)).decision).not.toMatchObject({ role: dec.role });
    }
    expect(met).toBeGreaterThan(2);
  });

  it('that a deck holds a card that reads the turn’s history, until the player knows of one', () => {
    const READERS = ['OP16-100', 'ST33-004'];
    const reads = (deck: { main: string[] }) => deck.main.some((id) => READERS.includes(id));
    // The first random Standard deck with such a card, against a tournament deck, which has none.
    let p2;
    for (let seed = 1; !p2; seed++) p2 = standardDecksFor(seed).find(reads);
    const decks = { p1: metaDecks()[0]!, p2 };
    expect(reads(decks.p1)).toBe(false);
    const met = { withheld: 0, shown: 0 };
    for (const { after } of steps(decks, 20)) {
      const s = internals(after);
      if (!s.hist) continue;
      const hist = (p: PlayerId) =>
        (projectForSearch(after, p).skeleton.state as { hist?: unknown }).hist;
      const seen = Object.keys(s.cards).some(
        (id) => READERS.includes(s.cards[id]!.card) && canSee(s, id, 'p1'),
      );
      expect(hist('p1') !== undefined).toBe(seen);
      // It is their own deck.
      expect(hist('p2')).toBeDefined();
      met[seen ? 'shown' : 'withheld']++;
    }
    expect(met.withheld).toBeGreaterThan(10);
    expect(met.shown).toBeGreaterThan(10);
  });
});
