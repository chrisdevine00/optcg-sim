/** The die roll that decides who chooses first or second (CR 5-2-1-4, `GameSetup.dice`). */
import { describe, expect, it } from 'vitest';
import {
  appendAction,
  createGame,
  IllegalAction,
  InvalidSetup,
  legalActions,
  project,
  projectEvents,
  queries,
  reduce,
  replay,
  startRecord,
  summaryHash,
  verifyReplay,
  whyNot,
  type Action,
  type GameEvent,
  type GameSetup,
  type GameState,
  type PlayerId,
} from '../../src/index.ts';
import { cards } from '../fixtures/index.ts';
import { KAIDO, LUFFY, vanillaDeck } from '../support/game.ts';

const setup = (over: Partial<GameSetup> = {}): GameSetup => ({
  seed: 1,
  cards: cards(),
  decks: {
    p1: { leader: LUFFY, main: vanillaDeck('Red') },
    p2: { leader: KAIDO, main: vanillaDeck('Purple') },
  },
  dice: true,
  ...over,
});

const hand = (s: GameState, p: PlayerId): number => queries.zone(s, p, 'hand').length;
const roll = (player: PlayerId): Action => ({ type: 'roll', player });

interface Rolled {
  state: GameState;
  events: GameEvent[];
  rounds: { p1: number; p2: number }[];
}

/** Rolls until someone may choose, checking who is asked each time. */
function rollOff(start: GameState): Rolled {
  let state = start;
  const events: GameEvent[] = [];
  const rounds: Rolled['rounds'] = [];
  for (let i = 0; queries.decision(state)?.kind === 'roll'; i++) {
    const who = i % 2 === 0 ? 'p1' : 'p2';
    expect(queries.decision(state)!.player).toBe(who);
    const step = reduce(state, roll(who));
    const e = step.events.find((x) => x.type === 'DieRolled')!;
    expect(e).toMatchObject({ player: who, round: Math.floor(i / 2) + 1 });
    if (who === 'p1') rounds.push({ p1: e.value as number, p2: 0 });
    else rounds.at(-1)!.p2 = e.value as number;
    events.push(...step.events);
    state = step.state;
    if (i > 400) throw new Error('never ends');
  }
  return { state, events, rounds };
}

const seedWhere = (ok: (r: Rolled) => boolean): number => {
  for (let seed = 1; seed < 500; seed++)
    if (ok(rollOff(createGame(setup({ seed })).state))) return seed;
  throw new Error('no such seed');
};

describe('the die roll for first player', () => {
  it('comes first: p1 rolls, then p2, with no hand drawn and no first player yet', () => {
    const { state, events } = createGame(setup());
    expect(queries.decision(state)).toMatchObject({ kind: 'roll', player: 'p1' });
    expect(legalActions(state)).toEqual([roll('p1'), { type: 'concede', player: 'p1' }]);
    expect(events.find((e) => e.type === 'GameStarted')).not.toHaveProperty('chooser');
    const { state: done } = rollOff(state);
    expect(queries.decision(done)!.kind).toBe('chooseFirst');
    expect([hand(done, 'p1'), hand(done, 'p2')]).toEqual([0, 0]);
  });

  it('the higher number chooses; both choices are honored, and hands come only then', () => {
    for (let seed = 1; seed <= 40; seed++) {
      const { state, rounds, events } = rollOff(createGame(setup({ seed })).state);
      const last = rounds.at(-1)!;
      const winner = last.p1 > last.p2 ? 'p1' : 'p2';
      expect(queries.decision(state)).toMatchObject({ kind: 'chooseFirst', player: winner });
      expect(events.at(-1)).toMatchObject({ type: 'RollDecided', winner, round: rounds.length });
      for (const goFirst of [true, false]) {
        const after = reduce(state, { type: 'chooseFirst', goFirst, player: winner });
        const first = goFirst ? winner : winner === 'p1' ? 'p2' : 'p1';
        expect(after.events.find((e) => e.type === 'FirstPlayerChosen')).toMatchObject({
          chooser: winner,
          first,
        });
        expect(queries.decision(after.state)).toMatchObject({ kind: 'mulligan', player: first });
        expect([hand(after.state, 'p1'), hand(after.state, 'p2')]).toEqual([5, 5]);
      }
    }
  });

  it('a tie rolls again, both dice, as often as it takes', () => {
    const seed = seedWhere((r) => r.rounds.length >= 3);
    const { rounds, events } = rollOff(createGame(setup({ seed })).state);
    const decided = events.filter((e) => e.type === 'RollDecided');
    expect(decided).toHaveLength(rounds.length);
    rounds.forEach((x, i) => {
      const tie = i < rounds.length - 1;
      expect(x.p1 === x.p2).toBe(tie);
      expect(decided[i]!.winner === null).toBe(tie);
    });
  });

  it('is fair: every face and both players, over many seeds and with a server secret', () => {
    const games = 6000;
    for (const secret of [false, true]) {
      const faces = [0, 0, 0, 0, 0, 0];
      const wins = { p1: 0, p2: 0 };
      let dice = 0;
      let ties = 0;
      const n = secret ? games / 4 : games;
      for (let i = 0; i < n; i++) {
        const entropy = secret ? (i * 7919 + 13).toString(16).padStart(32, 'a') : undefined;
        const { rounds, state } = rollOff(
          createGame(setup({ seed: i, ...(entropy ? { entropy } : {}) })).state,
        );
        for (const x of rounds) {
          faces[x.p1 - 1]!++;
          faces[x.p2 - 1]!++;
          dice += 2;
        }
        ties += rounds.length - 1;
        wins[queries.decision(state)!.player]++;
      }
      // Chi-square, 5 degrees of freedom: 20.5 is one in a thousand. The seeds are fixed.
      const chi = faces.reduce((a, f) => a + (f - dice / 6) ** 2 / (dice / 6), 0);
      expect(chi).toBeLessThan(20.5);
      expect(Math.abs(wins.p1 - n / 2)).toBeLessThan(3.3 * Math.sqrt(n / 4));
      const rounds = dice / 2;
      expect(Math.abs(ties - rounds / 6)).toBeLessThan(3.3 * Math.sqrt((rounds * 5) / 36));
    }
  }, 60_000);

  it('only the player whose turn it is may roll, and only when asked', () => {
    const { state } = createGame(setup());
    expect(() => reduce(state, roll('p2'))).toThrow(IllegalAction);
    expect(whyNot(state, 'p1', { type: 'chooseFirst', goFirst: true })).not.toBeNull();
    const { state: done } = rollOff(state);
    const winner = queries.decision(done)!.player;
    const loser = winner === 'p1' ? 'p2' : 'p1';
    expect(() => reduce(done, roll(winner))).toThrow(IllegalAction);
    expect(() => reduce(done, { type: 'chooseFirst', goFirst: true, player: loser })).toThrow(
      IllegalAction,
    );
  });

  it('is public: both players see every roll until the game begins', () => {
    const seed = seedWhere((r) => r.rounds.length === 2);
    const { state } = createGame(setup({ seed }));
    expect(project(state, 'p2').rolls).toEqual([]);
    const one = reduce(state, roll('p1'));
    const value = one.events.find((e) => e.type === 'DieRolled')!.value;
    for (const p of ['p1', 'p2'] as const) {
      expect(project(one.state, p).rolls).toEqual([{ p1: value }]);
      expect(projectEvents(one.events, p)).toContainEqual(expect.objectContaining({ value }));
    }
    const { state: done, rounds } = rollOff(state);
    expect(project(done, 'p1').rolls).toEqual(rounds);
    let s = reduce(done, {
      type: 'chooseFirst',
      goFirst: true,
      player: queries.decision(done)!.player,
    }).state;
    expect(project(s, 'p1').rolls).toEqual(rounds);
    while (queries.decision(s)!.kind === 'mulligan')
      s = reduce(s, { type: 'mulligan', redraw: false, player: queries.decision(s)!.player }).state;
    expect(project(s, 'p1')).not.toHaveProperty('rolls');
  });

  it('the same position always rolls the same number, so going back cannot fish for a better one', () => {
    const { state } = createGame(setup({ seed: 9 }));
    const a = reduce(state, roll('p1'));
    const b = reduce(state, roll('p1'));
    expect(b.events).toEqual(a.events);
    expect(summaryHash(b.state as never)).toBe(summaryHash(a.state as never));
  });

  it('a recorded game with rolls and ties replays and verifies', () => {
    const seed = seedWhere((r) => r.rounds.length === 3);
    const { cards: lookup, ...start } = setup({ seed });
    let state = createGame({ ...start, cards: lookup }).state;
    let record = startRecord({ setup: JSON.parse(JSON.stringify(start)) }, state);
    const play = (a: Action): void => {
      state = reduce(state, a).state;
      record = appendAction(record, a, state);
    };
    while (queries.decision(state)!.kind === 'roll') play(roll(queries.decision(state)!.player));
    play({ type: 'chooseFirst', goFirst: false, player: queries.decision(state)!.player });
    while (queries.decision(state)!.kind === 'mulligan')
      play({ type: 'mulligan', redraw: true, player: queries.decision(state)!.player });
    expect(verifyReplay(record, lookup)).toMatchObject({ ok: true, finalChecked: true });
    expect(summaryHash(replay(record, lookup).state as never)).toBe(summaryHash(state as never));
  });

  it('is only for games that ask for it, and not with a chooser already named', () => {
    const { dice: _d, ...plain } = setup();
    const { state } = createGame(plain);
    expect(queries.decision(state)!.kind).toBe('chooseFirst');
    expect(project(state, 'p1')).not.toHaveProperty('rolls');
    expect(() => createGame(setup({ chooser: 'p1' }))).toThrow(InvalidSetup);
    expect(() => createGame(setup({ dice: 1 as never }))).toThrow(InvalidSetup);
  });
});
