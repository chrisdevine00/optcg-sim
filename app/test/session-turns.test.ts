/**
 * `GameSession.turns()` reads the turn starts it already holds instead of replaying the record (a
 * server calls it for each seat after every move), and says exactly what a replay says.
 */
import { rookie } from '@optcg/ai';
import * as engine from '@optcg/engine';
import type { GameState, PlayerId } from '@optcg/engine';
import { describe, expect, it, vi } from 'vitest';
import { GameSession, type Start } from '../src/session/index.ts';
import { cardMap, lookup, metaDecks } from './support.ts';

vi.mock('@optcg/engine', async (original) => {
  const real = await original<typeof engine>();
  return { ...real, reduce: vi.fn(real.reduce) };
});
const reduce = vi.mocked(engine.reduce);

const counterOf = (id: string) => cardMap().get(id)?.counter ?? null;

function play(s: GameSession, n: number): void {
  for (let i = 0; i < n; i++) {
    const p = s.decider();
    if (!p) return;
    const action = rookie(s.view(p), { seed: i * 31 + 7, counterOf }).action;
    expect(s.apply(p, action).ok).toBe(true);
  }
}

/** The turns as a replay finds them: the state's turn at the start and after each action. */
function replayed(s: GameSession): { turn: number; player: PlayerId }[] {
  const rec = s.exportRecord();
  const out: { turn: number; player: PlayerId }[] = [];
  const note = (g: GameState) => {
    const t = engine.queries.turn(g);
    if (t.number > 0 && out.at(-1)?.turn !== t.number)
      out.push({ turn: t.number, player: t.activePlayer });
  };
  let g =
    'setup' in rec.start
      ? engine.createGame({ ...rec.start.setup, cards: lookup }).state
      : engine.createFromScenario({ ...rec.start.scenario, cards: lookup }).state;
  note(g);
  for (const a of rec.actions) note((g = engine.reduce(g, a).state));
  return out;
}

const decks = metaDecks();
const setup = (entropy?: string): Start => ({
  setup: {
    seed: 11,
    decks: { p1: decks[0]!, p2: decks[4]! },
    ...(entropy ? { entropy } : {}),
  },
});
const player = (i: number) => ({
  leader: decks[i]!.leader,
  hand: decks[i]!.main.slice(0, 5),
  life: decks[i]!.main.slice(5, 9),
  deck: decks[i]!.main.slice(9, 40),
  costArea: { active: 6, rested: 0 },
});
const scenario: Start = {
  scenario: {
    seed: 5,
    turn: 7,
    activePlayer: 'p1',
    firstPlayer: 'p1',
    p1: player(0),
    p2: player(4),
  },
};

describe('GameSession.turns', () => {
  it.each([
    ['a game from its setup', setup()],
    ['a server game', setup('00112233445566778899aabbccddeeff')],
    ['a scenario that starts mid-game', scenario],
  ])('%s: the same turns as a replay, without replaying', (_name, start) => {
    const s = new GameSession(lookup, start, { p1: 'human', p2: 'human' });
    expect(s.turns()).toEqual(replayed(s));
    play(s, 120);
    const expected = replayed(s);
    expect(expected.length).toBeGreaterThan(2);
    reduce.mockClear();
    expect(s.turns()).toEqual(expected);
    expect(reduce).not.toHaveBeenCalled();
    // A rebuilt session and a rewound one agree with their own records.
    expect(GameSession.fromRecord(lookup, s.exportRecord()).turns()).toEqual(expected);
    s.rewindTo(Math.floor(s.actionCount / 2));
    expect(s.turns()).toEqual(replayed(s));
    expect(s.turns().length).toBeLessThan(expected.length);
  });
});
