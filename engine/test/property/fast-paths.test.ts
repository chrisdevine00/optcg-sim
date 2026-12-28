/**
 * The derive fast paths change no game (DECISIONS 2026-12-21): `untapAll` and `beginAttack` skip
 * the full live view when no modifier of the kind they read can be on the card, and the Damage
 * Step's reads share one memo. Every scripted card is dealt into a deck (every scripted Leader
 * leads a game, every other scripted card is in some 50-card deck), and each game is played twice
 * in lockstep from the same scenario with the same random legal actions: once with the fast paths,
 * once without. After every action the legal actions, the events and the whole state (definitions
 * aside, they are shared) must be equal. The test reports how many scripted cards were played.
 *
 * The decks ignore colours and copy limits (a scenario, not a constructed deck): the point is that
 * each card's scripts can run, not that the deck is legal. `ENGINE_GAMES` (nightly) adds seeds.
 */
import { describe, expect, it } from 'vitest';
import { SCRIPTED_IDS } from '@optcg/cards';
import {
  createFromScenario,
  legalActions,
  reduce,
  seedRng,
  shuffle,
  type Action,
  type CardId,
  type GameEvent,
  type GameState,
} from '../../src/index.ts';
import { defMayMake, internals, setFastPaths } from '../../src/testing.ts';
import { cards } from '../fixtures/index.ts';
import { pickAction } from '../support/random-game.ts';

const ACTIONS = 600;
/** Passes over the whole pool, each with its own deal (nightly: more). */
const PASSES = Math.max(6, Math.ceil(Number(process.env.ENGINE_GAMES ?? 0) / 500));

/** The state as data, without the definitions table (shared by both games, and large). */
const body = (g: GameState): string => {
  const { defs: _defs, ...rest } = internals(g);
  return JSON.stringify(rest);
};

type Outcome = { ok: true; state: GameState; events: GameEvent[] } | { ok: false; error: string };

function step(fast: boolean, state: GameState, action: Action): Outcome {
  setFastPaths(fast);
  try {
    const s = reduce(state, action);
    return { ok: true, state: s.state, events: s.events };
  } catch (e) {
    return { ok: false, error: String(e) };
  } finally {
    setFastPaths(true);
  }
}

function legal(fast: boolean, state: GameState): Action[] {
  setFastPaths(fast);
  try {
    return legalActions(state);
  } finally {
    setFastPaths(true);
  }
}

/** Games for one pass: every scripted Leader leads one, every other scripted card is dealt once. */
function deal(pass: number): { leaders: [CardId, CardId]; decks: [CardId[], CardId[]] }[] {
  const lookup = cards();
  const ids = [...SCRIPTED_IDS].sort();
  const leaders = ids.filter((id) => lookup(id)?.category === 'Leader');
  const others = ids.filter((id) => {
    const c = lookup(id);
    return c && c.category !== 'Leader';
  });
  // Preview cards are dealt after the rest: they come and go before release, and in the shuffle each
  // one would move every other game, so that the rare kinds below stop being reached.
  const preview = (id: CardId) => !!lookup(id)?.preview;
  const [shuffled, rng] = shuffle(
    others.filter((id) => !preview(id)),
    seedRng(0xfa57 + pass),
  );
  const pool = [...shuffled, ...others.filter(preview)];
  const [leadShuffled] = shuffle(
    leaders.filter((id) => !preview(id)),
    rng,
  );
  const lead = [...leadShuffled, ...leaders.filter(preview)];
  const nDecks = Math.max(Math.ceil(pool.length / 50), lead.length);
  const decks: CardId[][] = [];
  for (let i = 0; i < nDecks + (nDecks % 2); i++) {
    const deck: CardId[] = [];
    for (let k = 0; k < 50; k++) deck.push(pool[(i * 50 + k) % pool.length]!);
    decks.push(deck);
  }
  const games: { leaders: [CardId, CardId]; decks: [CardId[], CardId[]] }[] = [];
  for (let g = 0; g < decks.length / 2; g++) {
    games.push({
      leaders: [lead[(2 * g) % lead.length]!, lead[(2 * g + 1) % lead.length]!],
      decks: [decks[2 * g]!, decks[2 * g + 1]!],
    });
  }
  return games;
}

const side = (leader: CardId, deck: CardId[]) => ({
  leader,
  hand: deck.slice(0, 8),
  life: deck.slice(8, 12).map((card) => ({ card, faceUp: false })),
  deck: deck.slice(12),
  costArea: { active: 4, rested: 0 },
});

/** Across passes: the scripted cards played (or leading), and how often the fast paths' kinds were live. */
const played = new Set<CardId>();
const seen = { attackCost: 0, skipRefresh: 0, thrown: 0 };

/** Play one game from `start` in lockstep, fast paths on and off; returns the actions played. */
function lockstep(start: GameState, seed: number): number {
  let fast = start;
  let slow = start;
  let rng = seedRng(seed);
  let n = 0;
  for (; n < ACTIONS; n++) {
    const la = legal(true, fast);
    const lb = legal(false, slow);
    expect(JSON.stringify(la), `seed ${seed} action ${n}: legal actions`).toBe(JSON.stringify(lb));
    if (la.every((x) => x.type === 'concede')) break;
    let action: Action;
    [action, rng] = pickAction(la, rng);
    const a = step(true, fast, action);
    const b = step(false, slow, action);
    const where = `seed ${seed} action ${n} ${JSON.stringify(action)}`;
    if (!a.ok || !b.ok) {
      // A throw is a finding of its own (not this test's): both paths must throw alike.
      expect(a.ok ? 'ok' : a.error, where).toBe(b.ok ? 'ok' : b.error);
      seen.thrown++;
      break;
    }
    expect(JSON.stringify(a.events), `${where}: events`).toBe(JSON.stringify(b.events));
    expect(body(a.state), `${where}: state`).toBe(body(b.state));
    for (const e of a.events)
      if (e.type === 'CardPlayed' || e.type === 'EventActivated') played.add(String(e.card));
    for (const m of internals(a.state).mods)
      if (m.kind === 'attackCost' || m.kind === 'skipRefresh') seen[m.kind]++;
    fast = a.state;
    slow = b.state;
  }
  return n;
}

const scenario = (seed: number, p1: ReturnType<typeof side>, p2: ReturnType<typeof side>) =>
  createFromScenario({
    seed,
    cards: cards(),
    turn: 1,
    activePlayer: 'p1',
    firstPlayer: 'p1',
    p1,
    p2,
  }).state;

describe('the derive fast paths change no game', () => {
  for (let pass = 0; pass < PASSES; pass++) {
    it(`pass ${pass}: every scripted card dealt, both paths in lockstep`, () => {
      const games = deal(pass);
      let actions = 0;
      for (const [g, game] of games.entries()) {
        const seed = 7_000 + pass * 1_000 + g;
        for (const l of game.leaders) played.add(l);
        actions += lockstep(
          scenario(
            seed,
            side(game.leaders[0], game.decks[0]),
            side(game.leaders[1], game.decks[1]),
          ),
          seed,
        );
      }
      console.info(`[fast paths pass ${pass}] ${games.length} games, ${actions} actions`);
      expect(actions).toBeGreaterThan(0);
    }, 3_600_000);
  }

  // A permanent that can make one of the kinds (OP05-040 today) rarely meets its condition in a
  // random deal (OP05-040 needs a Doflamingo Leader). Each such card, found by the engine's own
  // per-definition check, starts on the field under every scripted Leader in turn.
  it('every card whose permanent can make either kind, on the field under every Leader', () => {
    const lookup = cards();
    const games = deal(0);
    const makers = new Set<CardId>();
    for (const g of games) {
      const defs = internals(
        scenario(1, side(g.leaders[0], g.decks[0]), side(g.leaders[1], g.decks[1])),
      ).defs;
      for (const [id, def] of Object.entries(defs))
        if (defMayMake(def, 'skipRefresh') || defMayMake(def, 'attackCost')) makers.add(id);
    }
    const leaders = [...SCRIPTED_IDS].filter((id) => lookup(id)?.category === 'Leader').sort();
    let actions = 0;
    let n = 0;
    for (const m of [...makers].sort()) {
      const cat = lookup(m)!.category;
      for (const [i, leader] of leaders.entries()) {
        const seed = 20_000 + n++;
        const g = games[i % games.length]!;
        const mine = side(leader, g.decks[0]);
        const placed =
          cat === 'Stage'
            ? { ...mine, stage: m }
            : cat === 'Character'
              ? { ...mine, characters: [m] }
              : { ...mine, hand: [m, ...mine.hand] };
        actions += lockstep(scenario(seed, placed, side(g.leaders[1], g.decks[1])), seed);
      }
    }
    console.info(
      `[fast paths planted] ${[...makers].sort().join(', ')}: ${n} games, ${actions} actions`,
    );
    expect(makers.size).toBeGreaterThan(0);
  }, 3_600_000);

  it('the games played most scripted cards and reached both modifier kinds', () => {
    const hit = [...SCRIPTED_IDS].filter((id) => played.has(id)).length;
    console.info(
      `[fast paths] ${hit}/${SCRIPTED_IDS.size} scripted cards played or leading; states holding ` +
        `an attackCost modifier ${seen.attackCost}, a skipRefresh modifier ${seen.skipRefresh}; ` +
        `games ended by a throw (both paths alike) ${seen.thrown}`,
    );
    expect(seen.attackCost).toBeGreaterThan(0);
    expect(seen.skipRefresh).toBeGreaterThan(0);
  });
});
