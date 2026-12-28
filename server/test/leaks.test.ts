/**
 * Nothing hidden leaves the server (ADR 0017): what a seat is sent before the game is over does not
 * depend on anything it may not see. That is the other seat's hand and deck list, the order of both
 * decks, both face-down Life areas, and the game's own randomness.
 *
 * The property is the engine's (engine/test/property/leaks.test.ts), asked of the server's messages:
 * two games that differ only in what a seat may not see must send it the same bytes. The second game
 * is made in two ways:
 *
 * - **The twin** (support/twin.ts): the same moves from other deck lists, so everything the engine works
 *   out from hidden cards is worked out anew. The engine's property has exemptions for what follows a
 *   reveal; this needs none, because a card the seat was ever shown is the same in both games. One
 *   thing is kept alike and explained there: when the other seat makes a move that other cards would
 *   not allow, the card it names, or else that seat's whole hand of the moment.
 * - **The engine's own permutation** of a position's hidden cards, put into the server's session. It
 *   also moves cards the seat once saw and lost sight of, which the twin leaves alone.
 *
 * Many positions are compared through `snapshotFor`, which is quick. A few whole games are compared as
 * the bytes on the sockets, where it is also checked that a `state` is exactly what `snapshotFor` gives.
 *
 * `over` holds the record on purpose, and `rematch-ready` comes after it: neither is compared.
 */
import {
  deckIssues,
  nextInt,
  seedRng,
  type Action,
  type CardLookup,
  type GameState,
  type PlayerId,
} from '@optcg/engine';
import { afterAll, afterEach, beforeEach, describe, expect, it } from 'vitest';
import { diffPaths } from '../../engine/test/support/diff.ts';
import { permuted } from '../../engine/test/support/hidden.ts';
import { pickAction } from '../../engine/test/support/pick-action.ts';
import { entropyFor } from '../../engine/test/support/seed.ts';
import { internals } from '../../engine/src/testing.ts';
import { GameSession, type SessionRecord } from '../../app/src/session/index.ts';
import { ready } from '../src/cards.ts';
import type { GameServerMsg } from '../src/protocol.ts';
import { HUMANS } from '../src/room-store.ts';
import { snapshotFor } from '../src/snapshot.ts';
import { IDLE_MS } from '../src/timing.ts';
import {
  deckAround,
  decksFor,
  formatOf,
  playAtRandom,
  type Decks,
  type Kind,
} from './support/games.ts';
import { endRooms, FakeGroup, NAMES, other } from './support/room.ts';
import { ScriptedRoom, type Step } from './support/scripted-room.ts';
import { secretFinder } from './support/secrets.ts';
import { positionsOf, twinOf, type Line, type Setup, type Twin } from './support/twin.ts';

const SEATS = ['p1', 'p2'] as const;
const KINDS = ['meta', 'standard', 'extra'] as const;

/** A game of one kind, from its seed alone. */
interface Game {
  name: string;
  kind: Kind;
  seed: number;
  setup: Setup;
  decks: Decks;
}
/** `dice: false`: the positions found by hand are counted in games that opened without a roll. */
async function gameFor(seed: number, kind: Kind, dice = true): Promise<Game> {
  const decks = decksFor(kind, seed, await ready);
  return {
    name: `seed ${seed} (${kind})`,
    kind,
    seed,
    // A number no message would hold by chance.
    setup: {
      seed: 3_000_000_000 + seed,
      entropy: entropyFor(seed),
      decks: { p1: decks.p1.deck, p2: decks.p2.deck },
      // As every game between friends opens (src/game-room.ts).
      ...(dice ? { dice } : {}),
    },
    decks,
  };
}

const stateMsg = (s: GameSession, seat: PlayerId): string =>
  JSON.stringify({
    t: 'state',
    seat,
    snapshot: snapshotFor(s, seat, NAMES),
  } satisfies GameServerMsg);

/** Where two messages differ, in words, or null. */
function difference(a: string | undefined, b: string | undefined): string | null {
  if (a === b) return null;
  if (a === undefined || b === undefined)
    return `${(a ?? b)!.slice(0, 80)} was sent in ${a === undefined ? 'the second' : 'the first'} game only`;
  const paths = diffPaths(JSON.parse(a), JSON.parse(b));
  return paths.length ? paths.join('\n    ') : 'only the order of the fields';
}

/** The first problems in full, and how many there are. */
const report = (problems: string[]): string =>
  problems.length > 6
    ? [...problems.slice(0, 6), `and ${problems.length - 6} more`].join('\n')
    : problems.join('\n');

/** The first `n` actions of a record, as the room keeps them. */
const upTo = (r: SessionRecord, n: number): SessionRecord => ({
  ...r,
  actions: r.actions.slice(0, n),
  auto: r.auto.filter((i) => i < n),
  snapshots: [],
});

/** What is wrong when `seat`'s snapshot is compared with that of its twin; the twin if nothing is. */
function againstTwin(
  lookup: CardLookup,
  { kind, seed, setup }: Pick<Game, 'kind' | 'seed' | 'setup'>,
  here: GameSession,
  seat: PlayerId,
): Twin | string {
  const record = here.exportRecord();
  const { actions } = record;
  let twin: Twin;
  try {
    twin = twinOf(setup, [actions], seat, formatOf(kind), lookup, seed + actions.length);
  } catch (e) {
    return `it has no twin: ${(e as Error).message}`;
  }
  const there = GameSession.fromRecord(lookup, { ...record, start: { setup: twin.setup } });
  const diff = difference(stateMsg(here, seat), stateMsg(there, seat));
  return diff ? `its twin differs:\n    ${diff}` : twin;
}

/** The session's own state, which only a test reaches into. */
const stateIn = (s: GameSession) => s as unknown as { state: GameState };

/**
 * Positions where a leak once was, by game: how many actions in, and to whom. The first four said
 * that a deck held a card which reads the turn's history; the others, whether the other seat had more
 * cards to choose from (DECISIONS 2026-12-22, "Four leaks").
 */
const FOUND = [
  [1019, 'standard', 87, 'p2'],
  [1022, 'standard', 134, 'p1'],
  [1032, 'extra', 87, 'p1'],
  [5589, 'standard', 64, 'p2'],
  [1039, 'meta', 167, 'p2'],
  [5262, 'standard', 21, 'p2'],
  [5377, 'extra', 130, 'p1'],
  [5540, 'meta', 123, 'p1'],
] as const;

/**
 * Games of the effects behind the other two of those leaks: a search of the whole deck told
 * how many cards in it matched, and "choose how to pay" was asked only if the hand could pay too. The
 * first deck is built around the cards named; the position is a question to that player.
 */
const MADE = [
  ['the search', 'OP13-079', ['OP05-097'], 7001, 2],
  ['the search', 'OP01-061', ['OP01-098', 'OP01-116'], 7002, 4],
  ['the search', 'OP01-060', ['OP01-069', 'OP01-072'], 7012, 73],
  ['the search', 'OP01-031', ['OP02-030', 'OP01-032'], 7076, 173],
  ['the search', 'OP01-061', ['OP08-073', 'OP08-071'], 7341, 85],
  ['how to pay', 'OP06-020', ['OP06-033', 'OP06-041'], 7125, 79],
  ['how to pay', 'OP06-020', ['OP06-033', 'OP06-041'], 7413, 163],
] as const;

describe('a snapshot', () => {
  const GAMES = 80;
  const PER_GAME = 5;

  it('is the same whatever the hidden cards are, at 400 positions, for both seats', async () => {
    const lookup = await ready;
    const problems: string[] = [];
    const met = { positions: 0, changed: 0, damage: 0, secret: 0, rewound: 0, skipped: 0, kept: 0 };
    for (let g = 0; g < GAMES; g++) {
      const { name, kind, seed, setup } = await gameFor(1000 + g, KINDS[g % KINDS.length]!);
      const played = new GameSession(lookup, { setup }, HUMANS);
      let rng = playAtRandom(played, seedRng(seed));
      const record = played.exportRecord();
      const last = record.actions.length - 1;
      const decisions = positionsOf(setup, record.actions, lookup).map(
        (s) => internals(s).decision,
      );
      for (let k = 0; k < PER_GAME; k++) {
        let at: number;
        [at, rng] = nextInt(rng, last);
        // Two of the five where the engine is most likely to give something away: a Life card is being
        // taken, or cards of a hidden zone are looked at or chosen from.
        const telling = (i: number) =>
          k === 0 ? decisions[i]?.kind === 'trigger' : decisions[i]?.secret === true;
        if (k < 2) for (let i = 0; i < last && !telling(at); i++) at = (at + 1) % last;
        const here = GameSession.fromRecord(lookup, upTo(record, at));
        if (k === 2) {
          // After a rewind, live as the room does it. The twin plays only what was kept, so anything
          // left of the undone moves would show.
          here.backToLastDecision(SEATS[g % 2]!);
          at = here.actionCount;
        }
        const line = record.actions.slice(0, at);
        const hidden = secretFinder(setup, [line], lookup);
        const position = internals(stateIn(here).state);
        met.positions++;
        if (position.decision?.kind === 'trigger') met.damage++;
        if (position.decision?.secret) met.secret++;
        if (here.rewound) met.rewound++;
        if (here.autoSkipped.length) met.skipped++;
        for (const seat of SEATS) {
          const what = `${name}, after ${at} actions${here.rewound ? ' (rewound)' : ''}, to ${seat}`;
          const sent = stateMsg(here, seat);
          const secret = hidden(sent);
          if (secret) problems.push(`${what}: it holds ${secret}`);
          const twin = againstTwin(lookup, { kind, seed, setup }, here, seat);
          if (typeof twin === 'string') problems.push(`${what}, ${twin}`);
          else {
            met.changed += twin.changed.p1 + twin.changed.p2;
            met.kept += twin.kept;
          }
          const order: number[] = [];
          while (order.length < 64) {
            let v: number;
            [v, rng] = nextInt(rng, 1 << 30);
            order.push(v);
          }
          stateIn(here).state = permuted(position, seat, order) as unknown as GameState;
          const diff = difference(sent, stateMsg(here, seat));
          stateIn(here).state = position as unknown as GameState;
          if (diff) problems.push(`${what}, with its hidden cards permuted:\n    ${diff}`);
        }
      }
    }
    expect(report(problems)).toBe('');
    expect(met.positions).toBe(GAMES * PER_GAME);
    // Most of about 100 cards are hidden from a seat at any time: the twins were really other games.
    expect(met.changed / met.positions / 2).toBeGreaterThan(50);
    expect(met.damage).toBeGreaterThan(20);
    expect(met.secret).toBeGreaterThan(20);
    expect(met.rewound).toBeGreaterThan(60);
    expect(met.skipped).toBeGreaterThan(100);
    // About 800 twins, and hardly a card in them kept for the sake of the other seat's own moves (5
    // when this was written): what that could hide is small.
    expect(met.kept).toBeLessThan(40);
  }, 180_000);

  it.each(FOUND)(
    'is the same where a leak once was (seed %i, %s, %i actions, %s)',
    async (seed, kind, at, seat) => {
      const lookup = await ready;
      const { setup } = await gameFor(seed, kind, false);
      const played = new GameSession(lookup, { setup }, HUMANS);
      playAtRandom(played, seedRng(seed));
      const here = GameSession.fromRecord(lookup, upTo(played.exportRecord(), at));
      const twin = againstTwin(lookup, { kind, seed, setup }, here, seat);
      expect(typeof twin === 'string' ? twin : '').toBe('');
    },
  );

  it.each(MADE)(
    'is the same during and after %s (Leader %s with %j, seed %i, %i actions)',
    async (what, leader, cards, seed, at) => {
      const lookup = await ready;
      const kind = 'extra';
      const { setup: drawn } = await gameFor(seed, kind, false);
      const p1 = deckAround(leader, cards, lookup, seed);
      expect(deckIssues(p1, lookup, kind).filter((i) => i.severity === 'error')).toEqual([]);
      const setup = { ...drawn, decks: { ...drawn.decks, p1 } };
      const played = new GameSession(lookup, { setup }, HUMANS);
      playAtRandom(played, seedRng(seed));
      const record = played.exportRecord();
      const { decision, stack } = internals(positionsOf(setup, record.actions, lookup)[at]!);
      expect(decision).toMatchObject({ kind: 'choose', player: 'p1', secret: true });
      if (what === 'the search') expect(stack.at(-1)).toHaveProperty('look.0');
      else expect(decision!.prompt).toContain('choose how to pay');
      for (const n of [at, at + 1, at + 2]) {
        const here = GameSession.fromRecord(lookup, upTo(record, n));
        const twin = againstTwin(lookup, { kind, seed, setup }, here, 'p2');
        expect(typeof twin === 'string' ? `after ${n} actions, ${twin}` : '').toBe('');
      }
    },
  );

  it('is the same whatever the randomness still to come, until some of it shows', async () => {
    const lookup = await ready;
    const problems: string[] = [];
    let compared = 0;
    let moved = 0;
    /** Handles are made from random numbers: only which card is which counts, not their names. */
    const named = (text: string): string => {
      const names = new Map<string, string>();
      return text.replace(/"h[0-9a-f]{12}\b/g, (h) => {
        if (!names.has(h)) names.set(h, `"h:${names.size}`);
        return names.get(h)!;
      });
    };
    const drawn = (s: GameSession) => (internals(stateIn(s).state).rng as { pos: number }).pos;
    for (let g = 0; g < 20; g++) {
      const { name, seed, setup } = await gameFor(2000 + g, KINDS[g % KINDS.length]!);
      const here = new GameSession(lookup, { setup }, HUMANS);
      // From the very start in some games, before the first card is dealt out; else from mid-game.
      const from = g % 4 === 0 ? 0 : 10 * (g % 4) + g;
      let rng = playAtRandom(here, seedRng(seed), (s) => s.actionCount >= from);
      const there = GameSession.fromRecord(lookup, here.exportRecord());
      const state = internals(stateIn(there).state);
      const key = entropyFor(seed + 1_000_000);
      stateIn(there).state = {
        ...state,
        rng: { ...(state.rng as object), key },
        idRng: { ...(state.idRng as object), key },
      } as unknown as GameState;
      const start = drawn(here);
      for (let i = 0; i < 40; i++) {
        for (const seat of SEATS) {
          const [a, b] = [here, there].map((s) => named(stateMsg(s, seat)));
          const diff = difference(a, b);
          if (diff)
            problems.push(`${name}, ${i} moves after other entropy, to ${seat}:\n    ${diff}`);
          compared++;
        }
        const seat = here.decider();
        if (!seat || problems.length > 5) break;
        const options = here.view(seat).actions;
        let action: Action;
        [action, rng] = pickAction(options, rng);
        here.apply(seat, action, `n${i}`);
        // The same move, by its place in the list: the other game has its own handles.
        there.apply(seat, there.view(seat).actions[options.indexOf(action)]!, `n${i}`);
        // A shuffle, or a card picked at random. What follows may show it.
        if (drawn(here) !== start) break;
        moved++;
      }
    }
    expect(report(problems)).toBe('');
    expect(compared).toBeGreaterThan(400);
    expect(moved).toBeGreaterThan(200);
  });
});

type Told = Exclude<GameServerMsg['t'], 'over' | 'rematch-ready'>;

describe('the bytes a socket receives', () => {
  /** How many of each were compared. A new kind of message does not compile until it is listed. */
  const compared: Record<Told, number> = {
    state: 0,
    waiting: 0,
    'rewind-asked': 0,
    'rewind-answered': 0,
    refused: 0,
    cancelled: 0,
  };
  const refusals = new Set<string>();
  beforeEach(() => void FakeGroup.install());
  let ran = 0;
  afterEach(async () => {
    await endRooms();
    ran++;
  });
  afterAll(() => {
    // Totals over the whole suite: they say nothing of one game run by its name.
    if (ran < KINDS.length + SEATS.length) return;
    for (const [t, n] of Object.entries(compared))
      expect(n, `${t} was never compared`).toBeGreaterThan(0);
    expect([...refusals].sort()).toEqual(
      ['illegal', 'no-rewind', 'not-yet', 'not-your-decision', 'stale'].sort(),
    );
  });

  /**
   * An automatic answer names its move by the time and a counter of the whole server process. The
   * counter goes on from one room to the next, whatever the cards, so it is counted anew here.
   */
  const recount = (steps: string[][]): string[][] => {
    const ids = new Map<string, string>();
    return steps.map((list) =>
      list.map((text) =>
        text.replace(/"intentId":"(i[0-9a-z]{8,})"/g, (_m, id: string) => {
          if (!ids.has(id)) ids.set(id, `auto-${ids.size}`);
          return `"intentId":"${ids.get(id)!}"`;
        }),
      ),
    );
  };

  /** Everything `seat` was sent in two rooms that played the same script, as far as `b` played it. */
  function compare(what: string, a: ScriptedRoom, b: ScriptedRoom, seat: PlayerId, script: Step[]) {
    const problems: string[] = [];
    const [first, second] = [a, b].map((r) => recount(r.got.map((got) => got[seat])));
    second!.forEach((other, i) => {
      const list = first![i]!;
      for (let k = 0; k < Math.max(list.length, other.length); k++) {
        const m = JSON.parse((list[k] ?? other[k])!) as GameServerMsg;
        if (m.t === 'over' || m.t === 'rematch-ready') continue;
        // Fails for a message of a kind that is not listed.
        expect(compared, m.t).toHaveProperty(m.t);
        compared[m.t]++;
        if (m.t === 'refused') refusals.add(m.code);
        const diff = difference(list[k], other[k]);
        const step = JSON.stringify(script[i])?.slice(0, 200);
        if (diff) problems.push(`${what}, step ${i} ${step}, ${m.t} to ${seat}:\n    ${diff}`);
      }
    });
    expect(report(problems)).toBe('');
  }

  /**
   * A moment in a script: how many of its steps were taken, and the game's course up to there. A twin
   * is made for one moment. One made for the end alone would say little of the start, since by then
   * most cards of the first hands were shown.
   */
  interface Moment {
    steps: number;
    lines: Line[];
  }

  /** Plays a room at random from what its players are shown, and returns the script it followed. */
  async function perform(
    r: ScriptedRoom,
    seed: number,
  ): Promise<{ script: Step[]; moments: Moment[] }> {
    const lookup = await ready;
    const script: Step[] = [];
    const moments: Moment[] = [];
    const moment = async () => {
      const { actions, rewinds } = await r.record();
      // After a rewind both seats were also shown the course it undid.
      const undone = rewinds.map((x) => [...actions.slice(0, x.to), ...x.undone]);
      moments.push({ steps: script.length, lines: [actions, ...undone] });
    };
    let rng = seedRng(seed);
    const take = async (...steps: Step[]) => {
      for (const step of steps) {
        script.push(step);
        await r.take(step);
      }
    };
    const act = (seat: PlayerId, action: Action, at: number, intentId: string): Step => ({
      do: 'send',
      seat,
      msg: { t: 'act', action, at, intentId },
    });
    const say = (seat: PlayerId, t: 'rewind-ask' | 'end'): Step => ({
      do: 'send',
      seat,
      msg: { t },
    });
    const answer = (seat: PlayerId, accept: boolean): Step => ({
      do: 'send',
      seat,
      msg: { t: 'rewind-answer', accept },
    });
    let rewound = false;
    for (let i = 0; i < 60; i++) {
      const seat = r.now.p1.decider;
      if (!seat) break;
      const foe = other(seat);
      const at = r.now[seat].actionCount;
      // What each may ask, and is told no. None of the answers may depend on a hidden card.
      if (i % 5 === 0)
        for (const p of SEATS)
          await take(
            act(p, { type: 'playCard', card: `${other(p)}.hand.0`, player: p }, at, `x${i}`),
            act(
              p,
              { type: 'counter', card: 'p1.life.0', target: 'p2.deck.0', player: p },
              at,
              `y${i}`,
            ),
            act(p, { type: 'endCounter', player: p }, at + 1, `z${i}`),
            say(p, 'end'),
          );
      const mine = (p: PlayerId) => r.now[p].log.moves.some((m) => m.player === p && !m.auto);
      if (i === 0) await take(say(seat, 'rewind-ask'));
      if (i === 10) await take({ do: 'leave', seat }, { do: 'join', seat });
      if (i === 15) await take({ do: 'leave', seat: foe }, { do: 'join', seat: foe });
      if (i === 20) await take({ do: 'wait', ms: IDLE_MS });
      if (i === 10 || i === 20) await moment();
      if (i === 25 || i === 45) await take({ do: 'sleep' });
      if (i === 30 && mine(seat)) {
        await take(say(seat, 'rewind-ask'), answer(foe, false));
        await moment();
      }
      // This one the move below answers.
      if (i === 35 && mine(foe)) {
        await take(say(foe, 'rewind-ask'));
        await moment();
      }
      if (i >= 40 && !rewound && mine(foe)) {
        await take(say(foe, 'rewind-ask'), answer(seat, true));
        await moment();
        rewound = true;
        continue;
      }
      let action: Action;
      [action, rng] = pickAction(r.now[seat].view.actions, rng);
      await take(act(seat, action, at, `m${i}`));
      if (i % 10 === 3) {
        // The room sends just what `snapshotFor` gives, so what holds for the one holds for the other.
        const session = GameSession.fromRecord(lookup, await r.record());
        for (const p of SEATS) expect(r.got.at(-1)![p]).toContain(stateMsg(session, p));
      }
    }
    await moment();
    expect(rewound).toBe(true);
    return { script, moments };
  }

  it.each(KINDS.map((kind, i) => [kind, 3001 + i] as const))(
    'are the same in two rooms that differ only in what the seat may not see (%s, seed %i)',
    async (kind, seed) => {
      const lookup = await ready;
      const { name, setup, decks } = await gameFor(seed, kind);
      const room = await ScriptedRoom.open(kind, setup);
      await room.start(decks);
      const { script, moments } = await perform(room, seed);
      expect(moments).toHaveLength(6);
      expect((await room.record()).start).toEqual({ setup });
      const hidden = secretFinder(setup, moments.at(-1)!.lines, lookup);
      for (const got of room.got)
        for (const text of [...got.p1, ...got.p2])
          if (!text.startsWith('{"t":"over"')) expect(hidden(text), text.slice(0, 80)).toBeNull();

      const all: Step[] = [
        ...SEATS.map((p) => ({ do: 'join', seat: p }) as const),
        ...SEATS.map((p) => ({ do: 'send', seat: p, msg: { t: 'deck', ...decks[p] } }) as const),
        ...script,
      ];
      for (const { steps, lines } of moments)
        for (const seat of SEATS) {
          const twin = twinOf(setup, lines, seat, formatOf(kind), lookup, seed + steps);
          expect(twin.changed.p1 + twin.changed.p2).toBeGreaterThan(50);
          expect(twin.kept).toBeLessThan(8);
          const second = await ScriptedRoom.open(kind, setup);
          const { p1, p2 } = twin.setup.decks;
          await second.start({ p1: { deck: p1 }, p2: { deck: p2 } });
          for (const step of script.slice(0, steps)) await second.take(step);
          compare(`${name}, up to step ${steps + 4}`, room, second, seat, all);
        }
    },
    120_000,
  );

  it.each(SEATS)(
    'say nothing to %s of the deck the other has put in, up to a cancel',
    async (seat) => {
      const foe = other(seat);
      const { setup, decks } = await gameFor(4000, 'standard');
      const cards = decks[foe].deck;
      const script = (deck: Decks['p1']): Step[] => [
        { do: 'send', seat: foe, msg: { t: 'deck', ...deck } },
        {
          do: 'send',
          seat,
          msg: { t: 'act', action: { type: 'endTurn', player: seat }, intentId: 'a', at: 0 },
        },
        { do: 'send', seat, msg: { t: 'rewind-ask' } },
        { do: 'leave', seat },
        { do: 'join', seat },
        { do: 'send', seat, msg: { t: 'end' } },
      ];
      const played = [];
      for (const deck of [
        cards,
        (await gameFor(4001, 'standard')).decks[foe].deck,
        { ...cards, main: [] },
      ]) {
        const room = await ScriptedRoom.open('standard', setup);
        for (const step of script({ deck })) await room.take(step);
        played.push(room);
      }
      expect(played[0]!.got.at(-1)![seat]).toEqual(['{"t":"cancelled"}']);
      for (const room of played.slice(1))
        compare('no game yet', played[0]!, room, seat, script({ deck: cards }));
    },
  );
});
