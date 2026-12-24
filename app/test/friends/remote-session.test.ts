/**
 * The client side of a friend game (app/src/friends/): fed only what the server sends one seat, it must
 * answer as the server's own session does for that seat, never claim more than it was shown, and keep
 * to the protocol (server/src/protocol.ts) when it sends moves.
 */
import { SCRIPTS } from '@optcg/cards';
import {
  ENGINE_VERSION,
  type Action,
  type GameState,
  type Intent,
  type PlayerId,
  type PlayerSpec,
  type ProjectedView,
  type ViewCard,
} from '@optcg/engine';
import { describe, expect, it, vi } from 'vitest';
import { internals } from '../../../engine/src/testing.ts';
import type { GameServerMsg, SeatSnapshot } from '../../../server/src/protocol.ts';
import { refusal } from '../../../server/src/refusals.ts';
import { MIRROR_FILL, Mirror, mirrorFrom } from '../../src/friends/mirror.ts';
import { MOVE_STOPPED, RemoteSession } from '../../src/friends/remote-session.ts';
import type { GameSession } from '../../src/session/index.ts';
import { cardMap, lookup, metaDecks } from '../support.ts';
import {
  HELLO,
  NAMES,
  other,
  playOn,
  positions,
  Room,
  SEATS,
  serverGame,
  serverPosition,
  wire,
} from './support.ts';

vi.setConfig({ testTimeout: 60_000 });

const times = (n: number, card: string): string[] => Array.from({ length: n }, () => card);
const stateOf = (game: GameSession) =>
  internals((game as unknown as { state: Parameters<typeof internals>[0] }).state);
const without = (type: Action['type'], actions: readonly Action[]) =>
  actions.filter((a) => a.type !== type);

/** Everything `seat` could try with its own cards, legal or not. */
function tries(game: GameSession, seat: PlayerId): Intent[] {
  const { zones, actions } = game.view(seat);
  const mine = zones[seat];
  const theirs = zones[other(seat)];
  const field = [...mine.leader, ...mine.characters];
  const out: Intent[] = [
    { type: 'endTurn' },
    { type: 'endCounter' },
    { type: 'done' },
    { type: 'concede' },
    { type: 'block', blocker: null },
    { type: 'trigger', activate: true },
    { type: 'optional', accept: true },
  ];
  for (const { handle: card } of mine.hand)
    out.push(
      { type: 'playCard', card },
      { type: 'counter', card, target: mine.leader[0]!.handle },
      { type: 'pick', choice: card },
    );
  for (const c of [...field, ...mine.stage])
    for (const ab of SCRIPTS[c.card!]?.abilities ?? [])
      out.push({ type: 'activate', card: c.handle, ability: ab.id });
  for (const { handle } of field) {
    out.push({ type: 'giveDon', target: handle }, { type: 'block', blocker: handle });
    for (const t of [...theirs.leader, ...theirs.characters])
      out.push({ type: 'attack', attacker: handle, target: t.handle });
  }
  return [...out, ...actions.map(({ player: _p, intentId: _i, ...a }) => a as Intent)];
}

/**
 * What the simulated view `here` says otherwise than the server's (`there`). It may say that it does not
 * know: a face-down card, or no decision, answers or looked-at cards. A card that moved on the way has a
 * new handle in each, so handles not in `before` are only counted as new.
 */
function untrue(before: ProjectedView, there: ProjectedView, here: ProjectedView) {
  const known = new Set(JSON.stringify(before).match(/h[0-9a-f]{12}/g));
  const named = <T>(x: T): T =>
    JSON.parse(JSON.stringify(x).replace(/h[0-9a-f]{12}/g, (h) => (known.has(h) ? h : 'new'))) as T;
  const [a, b] = [named(there), named(here)];
  const wrong: string[] = [];
  let unknown = 0;
  const same = (what: string, x: unknown, y: unknown) => {
    if (JSON.stringify(x) !== JSON.stringify(y))
      wrong.push(`${what}: ${JSON.stringify(y)}, not ${JSON.stringify(x)}`);
  };
  const cards = (what: string, x: readonly ViewCard[], y: readonly ViewCard[]) => {
    same(`${what}, how many`, x.length, y.length);
    x.forEach((c, i) => {
      const mine = y[i];
      if (mine?.card === null && c.card !== null) {
        unknown++;
        same(`${what} ${i}`, { ...mine, handle: '', card: null }, FACE_DOWN);
      } else same(`${what} ${i}`, c, mine);
    });
  };
  for (const p of SEATS)
    for (const z of Object.keys(a.zones[p]) as (keyof ProjectedView['zones']['p1'])[])
      cards(`${p}.${z}`, a.zones[p][z], b.zones[p][z]);
  cards('resolving', a.resolving, b.resolving);
  if (
    b.decision === null &&
    a.decision !== null &&
    !['block', 'counter'].includes(a.decision.kind)
  ) {
    unknown++;
    same('actions', [], b.actions);
    same('looking', [], b.looking);
  } else {
    same('decision', a.decision, b.decision);
    same('looking', a.looking, b.looking);
    const offered = new Set(a.actions.map((x) => JSON.stringify(x)));
    for (const x of b.actions)
      if (!offered.has(JSON.stringify(x))) wrong.push(`offers ${JSON.stringify(x)}`);
    // It may miss only what a card it does not know could do.
    const mine = new Set(b.actions.map((x) => JSON.stringify(x)));
    for (const x of a.actions)
      if (!mine.has(JSON.stringify(x)) && !JSON.stringify(x).includes('"new"'))
        wrong.push(`misses ${JSON.stringify(x)}`);
  }
  const rest = ({
    zones: _z,
    resolving: _r,
    decision: _d,
    actions: _a,
    looking: _l,
    ...x
  }: ProjectedView) => x;
  same('the rest', rest(a), rest(b));
  return { wrong, unknown };
}
const FACE_DOWN = {
  handle: '',
  card: null,
  rested: false,
  faceUp: false,
  don: 0,
  power: null,
  cost: null,
  keywords: [],
};

// ---------------------------------------------------------------------------------------------
// What it shows
// ---------------------------------------------------------------------------------------------

describe('a remote session reads as the server’s session does for its seat', () => {
  const same = (room: Room, seat: PlayerId) => {
    const { game } = room;
    const remote = room.remote[seat];
    expect(remote.view(seat)).toEqual(wire(game.view(seat)));
    expect(remote.log(seat)).toEqual(wire(game.log(seat)));
    expect(remote.startEventsFor(seat)).toEqual(wire(game.startEventsFor(seat)));
    expect(remote.initialLife()).toEqual(game.initialLife());
    expect(remote.turns()).toEqual(game.turns());
    expect(remote.pendingLifeCard(seat)).toBe(game.pendingLifeCard(seat));
    for (const p of SEATS) expect(remote.characterSlots(p)).toEqual(game.characterSlots(p));
    for (const from of [0, Math.max(0, game.actionCount - 3), game.actionCount]) {
      expect(remote.eventsFrom(from, seat)).toEqual(wire(game.eventsFrom(from, seat)));
      expect(remote.eventTypesFrom(from)).toEqual(game.eventTypesFrom(from));
    }
    for (const k of ['actionCount', 'rewound', 'engineVersion'] as const)
      expect(remote[k]).toBe(game[k]);
    expect(remote.decider()).toBe(game.decider());
  };

  it('at any position, after a rewind too, and at the end', () => {
    let damage = 0;
    for (let seed = 0; seed < 6; seed++)
      positions(seed, 6, (game) => {
        const room = new Room(game);
        for (const seat of SEATS) {
          same(room, seat);
          if (room.remote[seat].pendingLifeCard(seat)) damage++;
        }
      });
    const room = new Room(serverGame(20));
    let rng = playOn(room.game, 1, (g) => g.actionCount > 60);
    room.showAll();
    room.rewind('p2');
    for (const seat of SEATS) same(room, seat);
    expect(room.remote.p1.rewound).toBe(true);
    rng = playOn(
      room.game,
      rng,
      (g) => g.decider() !== null && g.pendingLifeCard(g.decider()!) !== null,
    );
    room.showAll();
    for (const seat of SEATS) {
      same(room, seat);
      if (room.remote[seat].pendingLifeCard(seat)) damage++;
    }
    playOn(room.game, rng);
    room.showAll();
    for (const seat of SEATS) same(room, seat);
    expect(damage).toBeGreaterThan(0);
  });

  it('has nothing to show before the first state, and says so', () => {
    const { remote } = new Room(serverGame(1));
    const fresh = new RemoteSession(lookup, 'p1', () => undefined, { id: 'game-2', hello: HELLO });
    expect(fresh.ready).toBe(false);
    expect(() => fresh.view('p1')).toThrow('No state');
    expect(fresh.apply('p1', { type: 'concede', player: 'p1' }).ok).toBe(false);
    expect(remote.p1.ready).toBe(true);
    expect(remote.p1.names).toEqual({ p1: 'Ana', p2: 'Ben' });
  });

  it('knows its own seat only, and nothing that only a whole game can answer', () => {
    const { p1 } = new Room(serverGame(1)).remote;
    const them = 'p2' as const;
    for (const ask of [
      () => p1.view(them),
      () => p1.log(them),
      () => p1.whyNot(them, { type: 'endTurn' }),
      () => p1.preview(them, { type: 'endTurn', player: them }),
      () => p1.simulate(them, []),
      () => p1.optionalCostPayable(them, { type: 'endTurn', player: them }),
      () => p1.pendingLifeCard(them),
      () => p1.eventsFrom(0, them),
      () => p1.startEventsFor(them),
      () => p1.apply(them, { type: 'endTurn', player: them }),
    ])
      expect(ask).toThrow('seat');
    for (const ask of [
      () => p1.publicView(),
      () => p1.publicLog(),
      () => p1.translate(),
      () => p1.searchView(),
      () => p1.actionsSince(),
      () => p1.seed,
      () => p1.exportRecord(),
    ])
      expect(ask).toThrow('friend game');
    expect(() =>
      p1.receive({ t: 'state', seat: them } as Extract<GameServerMsg, { t: 'state' }>),
    ).toThrow('seat');
    // The server skips and rewinds; there is no going forward.
    expect([p1.autoSkip(), p1.rewindTo(), p1.rewindMove(), p1.backToLastDecision()]).toEqual([
      null,
      false,
      null,
      null,
    ]);
    expect([p1.canForward, p1.forward()]).toEqual([false, false]);
    expect(p1.gameId).toBe('game-1');
    expect(p1.engineVersion).toBe(ENGINE_VERSION);
  });
});

// ---------------------------------------------------------------------------------------------
// The mirror
// ---------------------------------------------------------------------------------------------

describe('questions about the seat’s own moves', () => {
  it('the fill is a Character with no text and no keyword, and no script', () => {
    const card = cardMap().get(MIRROR_FILL)!;
    expect(card).toMatchObject({
      category: 'Character',
      effectText: '',
      triggerText: null,
      keywords: [],
    });
    expect(SCRIPTS[MIRROR_FILL]).toBeUndefined();
  });

  it('whyNot agrees with the server for every own action, at 120 positions', () => {
    const met = { positions: 0, mirrored: 0, opaque: 0, legal: 0, reasons: 0, rewound: 0 };
    for (let seed = 0; seed < 20; seed++)
      positions(seed, 6, (game) => {
        if (met.positions % 6 === 5) game.backToLastDecision(game.decider()!);
        met.positions++;
        if (game.rewound) met.rewound++;
        const room = new Room(game);
        for (const seat of SEATS) {
          const remote = room.remote[seat];
          const { opaque } = game.searchView(seat).skeleton;
          met[opaque ? 'opaque' : 'mirrored']++;
          for (const intent of tries(game, seat)) {
            const server = game.whyNot(seat, intent);
            const here = remote.whyNot(seat, intent);
            const what = `${seat} ${JSON.stringify(intent)} at ${game.actionCount} of seed ${seed}`;
            if (server === null) met.legal++;
            else met.reasons++;
            // With no mirror only the reason may be less exact.
            if (opaque && server) expect(here, what).not.toBeNull();
            else expect(here, what).toEqual(server);
          }
        }
      });
    expect(met.positions).toBeGreaterThanOrEqual(100);
    expect(met.rewound).toBeGreaterThan(10);
    for (const k of ['mirrored', 'opaque', 'legal', 'reasons'] as const)
      expect(met[k], k).toBeGreaterThan(50);
  });

  it('preview and optionalCostPayable agree with the server, or say they do not know', () => {
    const met = { attacks: 0, unsure: 0, others: 0, unknown: 0, costs: 0 };
    for (let seed = 0; seed < 30; seed++)
      positions(seed, 8, (game) => {
        const seat = game.decider()!;
        const remote = new Room(game).remote[seat];
        const life = game.view(seat).zones;
        for (const a of game.view(seat).actions) {
          const [server, here] = [game.preview(seat, a), remote.preview(seat, a)];
          const what = `${JSON.stringify(a)} at ${game.actionCount} of seed ${seed}`;
          if (a.type === 'attack') {
            met.attacks++;
            if (here && JSON.stringify(here) === JSON.stringify(server)) continue;
            met.unsure++;
            expect(here, what).toEqual({
              cards: {},
              life: { p1: life.p1.life.length, p2: life.p2.life.length },
              ko: [],
              gameOver: false,
              battleUndecided: true,
            });
          } else {
            met.others++;
            if (here === null) met.unknown++;
            else expect(here, what).toEqual(server);
          }
          if (a.type === 'playCard' || a.type === 'activate') {
            const payable = remote.optionalCostPayable(seat, a);
            if (payable === null) continue;
            met.costs++;
            expect(payable, what).toBe(game.optionalCostPayable(seat, a));
          }
        }
      });
    expect(met.attacks).toBeGreaterThan(150);
    expect(met.unsure).toBeLessThan(met.attacks / 20);
    expect(met.unknown).toBeLessThan(met.others / 4);
    expect(met.costs).toBeGreaterThan(100);
  });

  it('simulate agrees with the server about every defense, or says it does not know', () => {
    const met = { defenses: 0, unknown: 0, damage: 0, ko: 0, veiled: 0 };
    for (let seed = 0; seed < 30; seed++) {
      const game = serverGame(seed);
      playOn(game, seed + 1, (g) => {
        const seat = g.decider()!;
        const { decision, actions } = g.view(seat);
        if (decision?.kind !== 'block' && decision?.kind !== 'counter') return false;
        const remote = new Room(g).remote[seat];
        for (const staged of [[], ...without('concede', actions).map((a) => [a])]) {
          const [server, here] = [g.simulate(seat, staged), remote.simulate(seat, staged)];
          const what = `${JSON.stringify(staged)} at ${g.actionCount} of seed ${seed}`;
          met.defenses++;
          if (here.error === 'Preview unavailable') {
            met.unknown++;
            continue;
          }
          const { view: _v, ...rest } = here;
          const { view, ...expected } = server;
          expect(rest, what).toEqual(expected);
          const { wrong, unknown } = untrue(g.view(seat), view, here.view);
          expect(wrong, what).toEqual([]);
          met.veiled += unknown;
          if (here.damage) met.damage++;
          met.ko += here.ko.length;
        }
        return met.defenses > (seed + 1) * 25;
      });
    }
    expect(met.defenses).toBeGreaterThan(400);
    expect(met.unknown).toBeLessThan(met.defenses / 10);
    expect(met.damage).toBeGreaterThan(300);
    expect(met.ko).toBeGreaterThan(5);
    expect(met.veiled).toBeGreaterThan(20);
  });

  it('knows an effect whose card has left for a hidden zone as its own cost', () => {
    // OP06-016: "You may place this Character at the bottom of the owner's deck: Give up to 1 of your
    // opponent's Characters −3000 power during this turn."
    const [deck, life] = [times(10, 'OP02-060'), times(2, 'OP02-060')];
    const game = serverPosition({
      turn: 5,
      activePlayer: 'p1',
      firstPlayer: 'p1',
      p1: { leader: 'ST03-001', characters: ['OP06-016'], deck, life },
      p2: { leader: 'ST04-001', characters: ['OP01-013'], deck, life },
    });
    const say = (type: Action['type']) => game.view('p1').actions.find((a) => a.type === type)!;
    game.apply('p1', say('activate'));
    while (game.view('p1').decision?.kind === 'optional')
      game.apply(
        'p1',
        game.view('p1').actions.find((a) => a.type === 'optional' && a.accept)!,
      );
    const pick = say('pick');
    const server = game.preview('p1', pick)!;
    // It does something.
    expect(Object.keys(server.cards)).toHaveLength(1);
    expect(new Room(game).remote.p1.preview('p1', pick)).toEqual(server);
    // Without that card's data the mirror does not say that nothing happens.
    const search = wire(game.searchView('p1'));
    expect(Mirror.of(search, (id) => (id === 'OP06-016' ? undefined : lookup(id)))).toBeNull();
  });

  it('speaks the server’s handles, which are not the mirror’s own', () => {
    const game = serverGame(2);
    playOn(game, 5, (g) =>
      ['attack', 'giveDon'].every((t) => g.view(g.decider()!).actions.some((a) => a.type === t)),
    );
    const seat = game.decider()!;
    const search = wire(game.searchView(seat));
    const attack = search.actions.find((a) => a.type === 'attack')!;
    const give = search.actions.find((a) => a.type === 'giveDon')!;
    // Without the mapping the mirror does not know the card at all.
    const bare = new Mirror(search, lookup, mirrorFrom(search, lookup)!, { handles: {} });
    expect(bare.whyNot(attack)).not.toBeNull();
    expect(bare.preview(attack)).toBeNull();
    const mirror = Mirror.of(search, lookup)!;
    expect(mirror.whyNot(attack)).toBeNull();
    // Handles go in, and come back.
    expect(Object.keys(mirror.preview(give)!.cards)).toEqual([give.target]);
  });

  it('with no mirror: only the offered actions are legal, and there is no preview', () => {
    const room = new Room(serverGame(4));
    playOn(room.game, 3, (g) => g.view(g.decider()!).actions.some((a) => a.type === 'attack'));
    const seat = room.game.decider()!;
    const snapshot = { t: 'state' as const, seat, snapshot: wire(snapshotOf(room, seat)) };
    snapshot.snapshot.search = {
      ...snapshot.snapshot.search,
      skeleton: { ...snapshot.snapshot.search.skeleton, opaque: true },
    };
    const remote = room.remote[seat];
    remote.receive(snapshot);
    expect(mirrorFrom(snapshot.snapshot.search, lookup)).toBeNull();
    const view = remote.view(seat);
    for (const a of view.actions) expect(remote.whyNot(seat, a)).toBeNull();
    expect(remote.whyNot(seat, { type: 'endCounter' })).toEqual({ text: 'Not available now.' });
    const attack = view.actions.find((a) => a.type === 'attack')!;
    expect(remote.preview(seat, attack)).toBeNull();
    expect(remote.optionalCostPayable(seat, attack)).toBeNull();
    expect(remote.pendingLifeCard(seat)).toBeNull();
    expect(remote.simulate(seat, [attack])).toEqual({
      ok: false,
      error: 'Preview unavailable',
      view,
      damage: null,
      lifeAfter: { p1: view.zones.p1.life.length, p2: view.zones.p2.life.length },
      ko: [],
      gameOver: false,
    });
  });

  it('while the other player decides on a card, it says so, and can still concede', () => {
    // ST01-006 is a Blocker, so p2 is asked about the attack.
    const [deck, life] = [times(10, 'OP02-060'), times(2, 'OP02-060')];
    const game = serverPosition({
      turn: 5,
      activePlayer: 'p1',
      firstPlayer: 'p1',
      p1: { leader: 'ST03-001', deck, life },
      p2: { leader: 'ST04-001', characters: ['ST01-006'], deck, life },
    });
    const { actions, zones } = game.view('p1');
    const attack = actions.find((a) => a.type === 'attack')!;
    game.apply('p1', attack);
    const room = new Room(game);
    const { p1 } = room.remote;
    expect(p1.decider()).toBe('p2');
    expect(game.searchView('p1').skeleton.opaque).toBe(true);
    const theirs = { text: 'Your opponent is deciding right now.' };
    expect(p1.whyNot('p1', { type: 'endTurn' })).toEqual(theirs);
    expect(p1.whyNot('p1', { type: 'giveDon', target: zones.p1.leader[0]!.handle })).toEqual(
      theirs,
    );
    expect(p1.preview('p1', attack)).toBeNull();
    expect(p1.whyNot('p1', { type: 'concede' })).toBeNull();
    expect(p1.apply('p1', { type: 'concede', player: 'p1' })).toEqual({ ok: true });
    room.take('p1');
    expect(p1.over).toMatchObject({ result: { winner: 'p2' }, reason: 'rules' });
  });

  it('what the server offers is legal, whatever the mirror thinks', () => {
    const room = new Room(serverGame(4));
    playOn(room.game, 3, (g) => g.view(g.decider()!).decision?.kind === 'main');
    const seat = room.game.decider()!;
    const snapshot = wire(snapshotOf(room, seat));
    const odd: Action = { type: 'attack', attacker: 'hffff', target: 'heeee', player: seat };
    snapshot.view = { ...snapshot.view, actions: [odd] };
    room.remote[seat].receive({ t: 'state', seat, snapshot });
    expect(room.remote[seat].whyNot(seat, odd)).toBeNull();
    // And what it does not offer is not, though the mirror would allow it.
    expect(room.remote[seat].whyNot(seat, { type: 'endTurn' })).toEqual({
      text: 'Not available now.',
    });
  });
});

const snapshotOf = (room: Room, seat: PlayerId) => {
  let kept: Extract<GameServerMsg, { t: 'state' }> | undefined;
  const tell = room.tell.bind(room);
  room.tell = (_seat, msg) => void (kept = msg as typeof kept);
  room.show(seat);
  room.tell = tell;
  return kept!.snapshot;
};

describe('a placeholder is never stated as a card', () => {
  const FILL = 'OP02-060';
  const deck = times(10, FILL);
  const life = times(2, FILL);

  it('a card a Blocker’s effect draws stays face down in the simulation', () => {
    // EB04-053: "[On Block] If you have 2 or less Life cards, draw 1 card."
    const game = serverPosition({
      turn: 5,
      activePlayer: 'p1',
      firstPlayer: 'p1',
      p1: { leader: 'ST03-001', deck, life },
      p2: { leader: 'ST04-001', characters: ['EB04-053'], hand: [FILL], deck, life },
    });
    const attack = game.view('p1').actions.find((a) => a.type === 'attack')!;
    game.apply('p1', attack);
    const { p2 } = new Room(game).remote;
    const block = p2.view('p2').actions.find((a) => a.type === 'block' && a.blocker !== null)!;
    const sim = p2.simulate('p2', [block]);
    expect(sim).toMatchObject({ ok: true, damage: { attackerPower: 5000, targetPower: 1000 } });
    const { hand } = sim.view.zones.p2;
    expect(hand.map((c) => c.card)).toEqual([FILL, null]);
    expect(hand[1]).toEqual({
      handle: 'p2.hand.1',
      card: null,
      rested: false,
      faceUp: false,
      don: 0,
      power: null,
      cost: null,
      keywords: [],
    });
    expect(JSON.stringify(sim)).not.toContain(MIRROR_FILL);
    // The card in hand can be a Counter then; the one drawn is not offered.
    const counters = sim.view.actions.filter((a) => a.type === 'counter');
    expect(new Set(counters.map((a) => a.card))).toEqual(new Set([hand[0]!.handle]));
  });

  it('no simulation shows a card milled, or looked at, on the way', () => {
    const at = { turn: 5, activePlayer: 'p1', firstPlayer: 'p1' } as const;
    const costArea = { active: 4, rested: 0 };
    // OP07-079: "[When Attacking] You may trash 2 cards from the top of your deck: ...".
    const mill = serverPosition({
      ...at,
      p1: { leader: 'OP07-079', deck, life },
      p2: { leader: 'ST04-001', deck, life },
    });
    // OP11-062: "[On Your Opponent's Attack] DON!! -1: Look at 1 card from the top of your
    // opponent's deck. Then, this Leader gains +1000 power during this battle."
    const look = serverPosition({
      ...at,
      p1: { leader: 'ST03-001', deck, life },
      p2: { leader: 'OP11-062', deck, life, costArea },
    });
    for (const [game, seat] of [
      [mill, 'p1'],
      [look, 'p2'],
    ] as const) {
      game.apply(
        'p1',
        game.view('p1').actions.find((a) => a.type === 'attack')!,
      );
      const remote = new Room(game).remote[seat];
      const use: Action = { type: 'optional', accept: true, player: seat };
      expect(remote.whyNot(seat, use)).toBeNull();
      expect(game.simulate(seat, [use]).ok).toBe(true);
      expect(remote.simulate(seat, [use])).toMatchObject({ error: 'Preview unavailable' });
    }
  });

  /** p1 attacks with its only Character (or its Leader), and p2 is asked for Counters. */
  const defended = (
    attacker: string | null,
    p2: {
      characters?: PlayerSpec['characters'];
      hand?: string[];
      life?: string[];
      trash?: string[];
    },
    at: 'leader' | 'characters' = 'leader',
    more: { deck?: string[] } = {},
  ) => {
    const game = serverPosition({
      turn: 5,
      activePlayer: 'p1',
      firstPlayer: 'p1',
      p1: { leader: 'ST03-001', characters: attacker ? [attacker] : [], deck, life },
      p2: { leader: 'ST04-001', hand: [FILL], deck: more.deck ?? deck, life, ...p2 },
    });
    const { zones, actions } = game.view('p1');
    const from = (attacker ? zones.p1.characters : zones.p1.leader)[0]!.handle;
    const target = zones.p2[at][0]!.handle;
    const attack = actions.find(
      (a) => a.type === 'attack' && a.attacker === from && a.target === target,
    )!;
    const preview = [game.preview('p1', attack), new Room(game).remote.p1.preview('p1', attack)];
    expect(preview[1]).toEqual(preview[0]);
    game.apply('p1', attack);
    while (game.autoSkip(true));
    expect(game.view('p2').decision?.kind).toBe('counter');
    return { game, p2: new Room(game).remote.p2 };
  };
  const end: Action = { type: 'endCounter', player: 'p2' };

  it('the Life card about to be taken is not named, nor what it could do', () => {
    const { game, p2 } = defended(null, { life: [...life, 'OP01-029'] });
    const [there, here] = [game.simulate('p2', [end]), p2.simulate('p2', [end])];
    expect(there.view.decision?.kind).toBe('trigger');
    expect(here).toMatchObject({ ok: true, damage: there.damage, lifeAfter: there.lifeAfter });
    expect([here.view.decision, here.view.actions]).toEqual([null, []]);
    expect(JSON.stringify(here)).not.toMatch(/ST01-003|Karoo/);
  });

  it('a Life card trashed by [Banish] is face down in the trash, and a real one is not', () => {
    const { game, p2 } = defended('P-045', { trash: [MIRROR_FILL], hand: [MIRROR_FILL] });
    const { view, lifeAfter } = p2.simulate('p2', [end]);
    expect(lifeAfter).toEqual(game.simulate('p2', [end]).lifeAfter);
    const { trash, hand } = view.zones.p2;
    expect(trash.map((c) => c.card).sort()).toEqual([MIRROR_FILL, null].sort());
    expect(hand.map((c) => c.card)).toEqual([MIRROR_FILL]);
  });

  it('a search of the whole deck claims nothing about what is in it', () => {
    // OP02-030: "[On K.O.] Play up to 1 green {Land of Wano} Character with a cost of 3 from your deck".
    const { game, p2 } = defended(
      'OP01-092',
      { characters: [{ card: 'OP02-030', rested: true }] },
      'characters',
      { deck: [...deck, 'OP01-043', 'OP01-043'] },
    );
    const [there, here] = [game.simulate('p2', [end]), p2.simulate('p2', [end])];
    expect(there.view.actions.filter((a) => a.type === 'pick')).toHaveLength(2);
    expect(here).toMatchObject({ ok: true, ko: there.ko, damage: there.damage });
    expect([here.view.decision, here.view.actions, here.view.looking]).toEqual([null, [], []]);
    // The search itself, once it is asked, is the server's own: these cards are shown to the seat.
    game.apply('p2', end);
    const asked = new Room(game).remote.p2;
    expect(asked.view('p2').decision?.kind).toBe('choose');
    for (const intent of tries(game, 'p2'))
      expect(asked.whyNot('p2', intent)).toEqual(game.whyNot('p2', intent));
    for (const a of asked.view('p2').actions) {
      const preview = asked.preview('p2', a);
      if (preview) expect(preview).toEqual(game.preview('p2', a));
      expect(asked.optionalCostPayable('p2', a) ?? true).toBe(true);
    }
  });

  it('no question about a card that searches the deck rests on what is in it', () => {
    // OP01-098: "[On Play] Reveal up to 1 [Artificial Devil Fruit SMILE] from your deck ...".
    const game = serverPosition({
      turn: 5,
      activePlayer: 'p1',
      firstPlayer: 'p1',
      p1: {
        leader: 'OP01-061',
        hand: ['OP01-098', FILL],
        deck: [...deck, 'OP01-116', 'OP01-116'],
        life,
        costArea: { active: 10, rested: 0 },
      },
      p2: { leader: 'ST04-001', deck, life },
    });
    let searched = false;
    for (let i = 0; i < 8; i++) {
      const { p1 } = new Room(game).remote;
      const { actions, decision, looking } = game.view('p1');
      searched ||= looking.length > 0;
      if (i > 0 && decision?.kind === 'main') break;
      for (const a of actions) {
        const preview = p1.preview('p1', a);
        if (preview) expect(preview).toEqual(game.preview('p1', a));
        const payable = p1.optionalCostPayable('p1', a);
        if (payable !== null) expect(payable).toBe(game.optionalCostPayable('p1', a));
      }
      for (const intent of tries(game, 'p1'))
        expect(p1.whyNot('p1', intent)).toEqual(game.whyNot('p1', intent));
      const next =
        actions.find((a) => a.type === 'playCard' && i === 0) ??
        actions.find((a) => a.type === 'pick' || (a.type === 'optional' && a.accept)) ??
        actions[0]!;
      game.apply('p1', next);
    }
    expect(searched).toBe(true);
  });

  it('fails loudly if it can no longer tell whether anything was left to chance', () => {
    const game = serverGame(4);
    playOn(game, 3, (g) => g.view(g.decider()!).decision?.kind === 'main');
    const search = wire(game.searchView(game.decider()!));
    const state = { ...internals(mirrorFrom(search, lookup)!), rng: 7 } as unknown as GameState;
    expect(() => new Mirror(search, lookup, state).preview(search.actions[0]!)).toThrow('random');
  });

  it('a [Banish] attack is still previewed: nothing rests on which Life card goes', () => {
    const game = serverPosition({
      turn: 5,
      activePlayer: 'p1',
      firstPlayer: 'p1',
      p1: { leader: 'ST03-001', characters: ['P-045'], deck, life },
      p2: { leader: 'ST04-001', deck, life },
    });
    const { zones, actions } = game.view('p1');
    const attacker = zones.p1.characters[0]!.handle;
    const attack = actions.find((a) => a.type === 'attack' && a.attacker === attacker)!;
    const preview = new Room(game).remote.p1.preview('p1', attack);
    expect(preview).toEqual(game.preview('p1', attack));
    expect(preview).toMatchObject({ battleUndecided: false, life: { p1: 2, p2: 1 } });
  });

  it('nothing is claimed of what is left to chance', () => {
    const game = serverGame(4);
    playOn(game, 1, (g) => g.view(g.decider()!).decision?.kind === 'mulligan');
    const seat = game.decider()!;
    const remote = new Room(game).remote[seat];
    const [keep, redraw] = [false, true].map((r): Action => ({
      type: 'mulligan',
      redraw: r,
      player: seat,
    }));
    expect(remote.preview(seat, keep!)).toEqual(game.preview(seat, keep!));
    // Which cards the new hand has is not known, not even that the old ones are gone.
    expect(remote.preview(seat, redraw!)).toBeNull();
    // OP01-094 K.O.s OP01-038: "Your opponent chooses 1 card from your hand; trash that card", unseen.
    const ko = serverPosition({
      turn: 5,
      activePlayer: 'p1',
      firstPlayer: 'p1',
      p1: {
        leader: 'OP01-061',
        characters: ['OP01-038'],
        hand: ['OP01-094', FILL, FILL, FILL],
        deck,
        life,
        costArea: { active: 10, rested: 0 },
      },
      p2: { leader: 'ST04-001', deck, life },
    });
    for (let i = 0; i < 12; i++) {
      const { p1 } = new Room(ko).remote;
      const { actions } = ko.view('p1');
      const next =
        actions.find((a) => a.type === 'playCard') ??
        actions.find((a) => (a.type === 'optional' && a.accept) || a.type === 'pick')!;
      const real = ko.preview('p1', next)!;
      if (real.ko.length === 0) {
        ko.apply('p1', next);
        continue;
      }
      // The game itself knows which card goes.
      expect(Object.values(real.cards).filter((c) => c.zone === 'trash')).toHaveLength(2);
      expect(p1.preview('p1', next)).toBeNull();
      return;
    }
    throw new Error('the K.O. never came');
  });

  it('nothing is claimed that rests on a card turned up on the way', () => {
    // OP17-039: "Reveal 1 card from the top of your deck. If its type includes ..., draw 2 cards."
    const game = serverPosition({
      turn: 5,
      activePlayer: 'p1',
      firstPlayer: 'p1',
      p1: { leader: 'OP17-039', hand: [FILL, FILL], deck, life },
      p2: { leader: 'ST04-001', deck, life },
    });
    const { zones, actions } = game.view('p1');
    const attack = actions.find((a) => a.type === 'attack')!;
    game.apply('p1', attack);
    let { p1 } = new Room(game).remote;
    expect(p1.view('p1').decision?.kind).toBe('optional');
    const use: Action = { type: 'optional', accept: true, player: 'p1' };
    const pick: Action = { type: 'pick', choice: zones.p1.hand[0]!.handle, player: 'p1' };
    // Up to the reveal it knows; past it, not.
    expect(p1.preview('p1', use)).toEqual(game.preview('p1', use));
    expect(p1.simulate('p1', [use, pick])).toMatchObject({
      ok: false,
      error: 'Preview unavailable',
    });
    game.apply('p1', use);
    ({ p1 } = new Room(game).remote);
    expect(p1.whyNot('p1', pick)).toBeNull();
    expect(p1.preview('p1', pick)).toBeNull();
  });
});

// ---------------------------------------------------------------------------------------------
// Sending moves
// ---------------------------------------------------------------------------------------------

/** A room at a decision of `kind`, where `also` holds; the seat that owes it, and its session. */
function roomAt(seed: number, also: (game: GameSession, seat: PlayerId) => boolean) {
  const game = serverGame(seed);
  playOn(game, seed + 1, (g) => also(g, g.decider()!));
  const seat = game.decider();
  if (!seat) throw new Error('no such position in this game');
  const room = new Room(game);
  return { room, seat, remote: room.remote[seat] };
}
const kindOf = (g: GameSession, seat: PlayerId) => g.view(seat).decision?.kind;
const atMain =
  (don = 1) =>
  (g: GameSession, seat: PlayerId) =>
    kindOf(g, seat) === 'main' && g.view(seat).don[seat].active >= don;

describe('one act at a time', () => {
  it('sends the act with the count it was made at, and holds it until it is answered', () => {
    const { room, seat, remote } = roomAt(6, atMain());
    const at = room.game.actionCount;
    const give = remote.view(seat).actions.find((a) => a.type === 'giveDon')!;
    const seen: unknown[] = [];
    remote.subscribe(() => seen.push(remote.unanswered));
    const before = remote.view(seat);
    expect(remote.unanswered).toBeNull();
    expect(remote.apply(seat, give, 'm1')).toEqual({ ok: true });
    const act = { t: 'act', action: give, intentId: 'm1', at };
    expect(room.sent[seat]).toEqual([act]);
    expect(remote.unanswered).toEqual(act);
    expect(seen).toEqual([act]);
    // Nothing is shown as done before the server says so.
    expect(remote.view(seat)).toBe(before);
    // A double tap sends nothing and changes nothing.
    const { version } = remote;
    expect(remote.apply(seat, give, 'm2').ok).toBe(false);
    expect([room.sent[seat].length, remote.version, remote.unanswered]).toEqual([1, version, act]);
    // A state with the same count is not the answer (a `hello` was, say).
    room.show(seat);
    expect(remote.unanswered).toEqual(act);
    room.take(seat);
    expect(remote.unanswered).toBeNull();
    expect(remote.actionCount).toBe(at + 1);
    expect(seen.at(-1)).toBeNull();
    expect(room.sent[seat]).toHaveLength(1);
  });

  it('refuses here what the server does not offer', () => {
    const { room, seat, remote } = roomAt(6, atMain());
    const r = remote.apply(seat, { type: 'endCounter', player: seat });
    expect(r.ok).toBe(false);
    expect(r.error).toBe(room.game.whyNot(seat, { type: 'endCounter' })!.text);
    expect(room.sent[seat]).toEqual([]);
    // The other player can always concede, and nothing else.
    const them = room.remote[other(seat)];
    expect(them.apply(other(seat), { type: 'endTurn', player: other(seat) }).ok).toBe(false);
    expect(them.apply(other(seat), { type: 'concede', player: other(seat) })).toEqual({ ok: true });
    room.take(other(seat));
    expect(remote.decider()).toBeNull();
  });

  it('a move of several acts goes one by one, under one intentId', () => {
    const { room, seat, remote } = roomAt(6, atMain(3));
    const at = room.game.actionCount;
    const give = remote.view(seat).actions.find((a) => a.type === 'giveDon')!;
    expect(remote.applyMove(seat, [give, give, give], 'don')).toEqual({ ok: true });
    for (let i = 0; i < 3; i++) {
      expect(room.acts(seat)).toHaveLength(i + 1);
      expect(room.acts(seat)[i]).toMatchObject({ action: give, intentId: 'don', at: at + i });
      room.take(seat);
    }
    expect(room.take(seat)).toBe(false);
    expect([remote.unanswered, remote.stopped]).toEqual([null, null]);
    expect(room.game.moves().at(-1)).toMatchObject({ start: at, end: at + 3, intentId: 'don' });
  });

  it('gives a move an intentId of its own when it is given none', () => {
    const { room, seat, remote } = roomAt(6, atMain(2));
    const give = remote.view(seat).actions.find((a) => a.type === 'giveDon')!;
    remote.applyMove(seat, [give, give]);
    room.take(seat);
    const [a, b] = room.acts(seat);
    expect(a!.intentId).toMatch(/^[A-Za-z0-9_-]{1,40}$/);
    expect(b!.intentId).toBe(a!.intentId);
  });

  it('stops a move that no longer fits, and says so', () => {
    const { room, seat, remote } = roomAt(6, atMain(1));
    const { don, actions } = remote.view(seat);
    const give = actions.find((a) => a.type === 'giveDon')!;
    const n = don[seat].active;
    remote.applyMove(seat, [...times(n + 1, '').map(() => give)], 'don');
    while (room.take(seat));
    expect(room.acts(seat)).toHaveLength(n);
    expect(remote.stopped).toBe(MOVE_STOPPED);
    expect(remote.unanswered).toBeNull();
    // The next move starts clean.
    remote.apply(
      seat,
      remote.view(seat).actions.find((a) => a.type === 'endTurn')!,
    );
    expect(remote.stopped).toBeNull();
  });
});

describe('a defense', () => {
  const FILL = 'OP02-060';
  const deck = times(10, FILL);
  const life = times(3, FILL);
  const attacked = (p2: { hand?: string[]; characters?: string[] }, hits = 1) => {
    const game = serverPosition({
      turn: 5,
      activePlayer: 'p1',
      firstPlayer: 'p1',
      p1: { leader: 'ST03-001', characters: times(hits - 1, 'OP01-092'), deck, life },
      p2: { leader: 'ST04-001', deck, life, ...p2 },
    });
    const target = game.view('p1').zones.p2.leader[0]!.handle;
    const attack = game.view('p1').actions.find((a) => a.type === 'attack' && a.target === target)!;
    game.apply('p1', attack);
    while (game.autoSkip(true));
    return new Room(game);
  };
  const leaderOf = (room: Room) => room.remote.p2.view('p2').zones.p2.leader[0]!.handle;
  const block = (blocker: string | null): Action => ({ type: 'block', blocker, player: 'p2' });
  const end: Action = { type: 'endCounter', player: 'p2' };

  it('blocks, counters and ends, each after the last is answered', () => {
    const room = attacked({ characters: ['ST01-006'], hand: [FILL, FILL] });
    const { p2 } = room.remote;
    const { hand, characters } = p2.view('p2').zones.p2;
    const blocker = characters[0]!.handle;
    const counter: Action = {
      type: 'counter',
      card: hand[0]!.handle,
      target: blocker,
      player: 'p2',
    };
    p2.applyMove('p2', [block(blocker), counter, end], 'def');
    while (room.take('p2'));
    expect(room.acts('p2').map((m) => m.action.type)).toEqual(['block', 'counter', 'endCounter']);
    expect(p2.stopped).toBeNull();
    expect(p2.view('p2').battle).toBeNull();
  });

  it('skips the block when the server has moved on to Counters', () => {
    // No Blocker: the server has answered the Block Step itself.
    const room = attacked({ hand: [FILL, FILL] });
    const { p2 } = room.remote;
    expect(p2.view('p2').decision?.kind).toBe('counter');
    const counter: Action = {
      type: 'counter',
      card: p2.view('p2').zones.p2.hand[0]!.handle,
      target: leaderOf(room),
      player: 'p2',
    };
    expect(p2.applyMove('p2', [block(null), counter, end], 'def')).toEqual({ ok: true });
    while (room.take('p2'));
    expect(room.acts('p2').map((m) => m.action.type)).toEqual(['counter', 'endCounter']);
    expect(p2.stopped).toBeNull();
  });

  it('lets a closing endCounter go when the server has ended the Counter Step itself', () => {
    // The last card in hand is the Counter, so nothing more can be asked.
    const room = attacked({ hand: [FILL] });
    const { p2 } = room.remote;
    const counter: Action = {
      type: 'counter',
      card: p2.view('p2').zones.p2.hand[0]!.handle,
      target: leaderOf(room),
      player: 'p2',
    };
    p2.applyMove('p2', [counter, end], 'def');
    while (room.take('p2'));
    expect(room.acts('p2').map((m) => m.action.type)).toEqual(['counter']);
    expect([p2.stopped, p2.unanswered]).toEqual([null, null]);
  });

  it.each([false, true])('never answers a later battle (another Counter left: %s)', (more) => {
    const room = attacked({ hand: [FILL, FILL, FILL] }, 2);
    const { p2 } = room.remote;
    const counter: Action = {
      type: 'counter',
      card: p2.view('p2').zones.p2.hand[0]!.handle,
      target: leaderOf(room),
      player: 'p2',
    };
    const [, second] = p2.view('p2').zones.p2.hand;
    p2.applyMove(
      'p2',
      more ? [counter, { ...counter, card: second!.handle }, end] : [counter, end],
      'def',
    );
    // The connection drops, and by the time it is back another attack waits for Counters.
    const { game } = room;
    game.apply('p2', counter, 'def');
    game.apply('p2', end, 'elsewhere');
    const target = game.view('p1').zones.p2.leader[0]!.handle;
    const again = game.view('p1').actions.find((a) => a.type === 'attack' && a.target === target)!;
    game.apply('p1', again);
    while (game.autoSkip(true));
    room.show('p2');
    expect(p2.view('p2').decision?.kind).toBe('counter');
    expect(room.acts('p2')).toHaveLength(1);
    expect([p2.unanswered, p2.lost]).toEqual([null, null]);
    expect(p2.stopped).toBe(more ? MOVE_STOPPED : null);
  });

  it('stops at a Counter that cannot be used any more', () => {
    const room = attacked({ characters: ['ST01-006'], hand: [FILL, FILL] });
    const { p2 } = room.remote;
    const gone: Action = {
      type: 'counter',
      card: 'hffffffffffff',
      target: leaderOf(room),
      player: 'p2',
    };
    p2.applyMove('p2', [block(null), gone, end], 'def');
    while (room.take('p2'));
    expect(room.acts('p2').map((m) => m.action.type)).toEqual(['block']);
    expect(p2.stopped).toBe(MOVE_STOPPED);
    expect(p2.view('p2').decision?.kind).toBe('counter');
  });
});

describe('the extra done', () => {
  const picks = (g: GameSession, seat: PlayerId) =>
    g.view(seat).actions.filter((a) => a.type === 'pick');
  /**
   * OP15-002: "You may trash any number of Event or Stage cards from your hand", with `n` of them in
   * it: a choice of hidden cards, which stays open when every one of them is picked.
   */
  const asking = (n: number) => {
    const FILL = 'OP02-060';
    const [deck, life] = [times(10, FILL), times(3, FILL)];
    const game = serverPosition({
      turn: 5,
      activePlayer: 'p1',
      firstPlayer: 'p1',
      p1: { leader: 'OP15-002', hand: [...times(n, 'OP06-041'), FILL], deck, life },
      p2: { leader: 'ST04-001', deck, life },
    });
    game.apply(
      'p1',
      game.view('p1').actions.find((a) => a.type === 'attack')!,
    );
    expect(stateOf(game).decision).toMatchObject({ kind: 'choose', player: 'p1', asksOn: true });
    expect(picks(game, 'p1')).toHaveLength(n);
    const room = new Room(game);
    return { room, seat: 'p1' as const, remote: room.remote.p1 };
  };
  const decks = { p1: metaDecks()[0]!, p2: metaDecks().find((d) => d.main.includes('OP15-101'))! };

  it('the mirror keeps such a choice open too', () => {
    const { room, seat, remote } = asking(1);
    const [pick] = picks(room.game, seat);
    expect(remote.preview(seat, pick!)).toEqual(room.game.preview(seat, pick!));
  });

  it('closes a choice that is still open with nothing left to pick, in the same move', () => {
    for (const n of [1, 2]) {
      const { room, seat, remote } = asking(n);
      const at = room.game.actionCount;
      remote.applyMove(seat, picks(room.game, seat), 'pick');
      while (room.take(seat));
      expect(room.acts(seat).map((m) => [m.action.type, m.intentId, m.at])).toEqual(
        [...times(n, 'pick'), 'done'].map((type, i) => [type, 'pick', at + i]),
      );
      expect(remote.stopped).toBeNull();
      expect(room.game.moves().find((m) => m.start === at)).toMatchObject({ end: at + n + 1 });
    }
  });

  it('knows of picks that were made already, also after a reload', () => {
    for (const [n, left] of [
      [1, ['done']],
      [2, ['pick', 'done']],
    ] as const) {
      const { room, seat, remote } = asking(n);
      expect(remote.picksKept).toBe(false);
      room.game.apply(seat, picks(room.game, seat)[0]!, 'pick');
      room.show(seat);
      expect(remote.picksKept).toBe(true);
      const offered = remote.view(seat).actions.filter((a) => a.type !== 'concede');
      expect(offered.map((a) => a.type)).toEqual(left);
      remote.apply(seat, offered.at(-1)!);
      while (room.take(seat));
      expect(remote.picksKept).toBe(false);
    }
  });

  it('does so for one pick alone, and not while more can be picked', () => {
    const one = asking(1);
    one.remote.apply(one.seat, picks(one.room.game, one.seat)[0]!, 'pick');
    while (one.room.take(one.seat));
    expect(one.room.acts(one.seat).map((m) => m.action.type)).toEqual(['pick', 'done']);
    const two = asking(2);
    two.remote.apply(two.seat, picks(two.room.game, two.seat)[0]!, 'pick');
    while (two.room.take(two.seat));
    expect(two.room.acts(two.seat).map((m) => m.action.type)).toEqual(['pick']);
    expect(two.remote.view(two.seat).decision?.kind).toBe('choose');
  });

  it('is sent once when the move asked for it too', () => {
    const { room, seat, remote } = asking(1);
    remote.applyMove(seat, [...picks(room.game, seat), { type: 'done', player: seat }], 'pick');
    while (room.take(seat));
    expect(room.acts(seat).map((m) => m.action.type)).toEqual(['pick', 'done']);
  });

  it('a done for a choice that has ended is dropped: it never answers a later one', () => {
    let met = 0;
    for (let seed = 0; seed < 40 && met < 12; seed++) {
      const game = serverGame(seed, decks);
      playOn(game, seed + 7, (g) => {
        const seat = g.decider()!;
        const d = stateOf(g).decision!;
        if (d.kind !== 'choose' || d.asksOn || g.view(seat).decision?.max !== 1) return false;
        const [pick] = picks(g, seat);
        if (!pick) return false;
        const room = new Room(g);
        const remote = room.remote[seat];
        remote.applyMove(seat, [pick, { type: 'done', player: seat }], `pick${met}`);
        while (room.take(seat));
        expect(room.acts(seat).map((m) => m.action.type)).toEqual(['pick']);
        expect(remote.stopped).toBeNull();
        met++;
        return true;
      });
    }
    expect(met).toBe(12);
  });

  it('a choice is another one if anything happened, or its words or its count differ', () => {
    const sends = (change: (s: SeatSnapshot) => void) => {
      const { room, seat, remote } = asking(2);
      const [first, second] = picks(room.game, seat);
      remote.applyMove(seat, [first!, second!], 'pick');
      room.game.apply(seat, first!, 'pick');
      const snapshot = wire(snapshotOf(room, seat));
      change(snapshot);
      remote.receive({ t: 'state', seat, snapshot });
      return [room.acts(seat).length, remote.stopped];
    };
    const decision = (s: SeatSnapshot) => s.view.decision as { prompt: string; max: number };
    expect(sends(() => undefined)).toEqual([2, null]);
    expect(sends((s) => void (decision(s).prompt += '!'))).toEqual([1, MOVE_STOPPED]);
    expect(sends((s) => void (decision(s).max = 2))).toEqual([1, MOVE_STOPPED]);
    expect(sends((s) => void s.log.events.at(-1)!.push({ type: 'Drew' } as never))).toEqual([
      1,
      MOVE_STOPPED,
    ]);
  });

  it('knows whether the same choice is still open', () => {
    // Every pick of 30 games: the engine keeps the picks of a choice that goes on.
    let open = 0;
    let ended = 0;
    for (let seed = 0; seed < 30; seed++) {
      const game = serverGame(seed);
      let rng = seed;
      for (;;) {
        rng = playOn(game, rng, (g) => picks(g, g.decider()!).length > 0);
        const seat = game.decider();
        if (!seat) break;
        const room = new Room(game);
        const remote = room.remote[seat];
        const n = stateOf(game).decision!.picked!.length;
        const list = picks(game, seat);
        // A second pick that is legal anywhere would answer a new question, if it were not checked.
        remote.applyMove(seat, [list[0]!, { type: 'done', player: seat }], 'pick');
        room.take(seat);
        const now = stateOf(game).decision;
        const same = now?.player === seat && now.kind === 'choose' && now.picked?.length === n + 1;
        const wantsDone = room.acts(seat).length === 2;
        const canDone = room.game.view(seat).actions.some((a) => a.type === 'done');
        expect(wantsDone, `seed ${seed}, ${game.actionCount}`).toBe(same && canDone);
        if (same) open++;
        else ended++;
        while (room.take(seat));
      }
    }
    expect(open).toBeGreaterThan(20);
    expect(ended).toBeGreaterThan(20);
  });
});

it('a question with one option is passed on, and never answered for the player', () => {
  // OP06-033: "trash 1 {Fish-Man} card from your hand or [The Ark Noah] from your hand or field".
  const FILL = 'OP02-060';
  const game = serverPosition({
    turn: 5,
    activePlayer: 'p1',
    firstPlayer: 'p1',
    p1: {
      leader: 'OP06-020',
      hand: ['OP06-033', FILL],
      stage: 'OP06-041',
      deck: times(10, FILL),
      life: times(3, FILL),
      costArea: { active: 8, rested: 0 },
    },
    p2: {
      leader: 'OP01-091',
      characters: [{ card: FILL, rested: true }],
      deck: times(10, FILL),
      life: times(3, FILL),
    },
  });
  const room = new Room(game);
  const { p1 } = room.remote;
  p1.apply(
    'p1',
    p1.view('p1').actions.find((a) => a.type === 'playCard')!,
  );
  room.take('p1');
  const use = p1.view('p1').actions.find((a) => a.type === 'optional' && a.accept)!;
  // The preview stops at the question, as the server does: the Stage is not said to be paid.
  expect(p1.preview('p1', use)).toEqual(game.preview('p1', use));
  expect(p1.preview('p1', use)!.cards).toEqual({});
  p1.apply('p1', use);
  while (room.take('p1'));
  expect(room.acts('p1')).toHaveLength(2);
  expect(p1.view('p1').decision).toMatchObject({ kind: 'choose', options: [{ id: '1' }] });
  expect(p1.unanswered).toBeNull();
});

describe('refusals', () => {
  it('stale: the move is dropped, and the server’s state follows by itself', () => {
    const { room, seat, remote } = roomAt(6, atMain(2));
    const give = remote.view(seat).actions.find((a) => a.type === 'giveDon')!;
    remote.applyMove(seat, [give, give], 'don');
    // Something the client has not heard of yet.
    room.game.apply(seat, give, 'elsewhere');
    let told = 0;
    remote.subscribe(() => told++);
    room.tell(seat, refusal('stale'));
    expect(told).toBe(1);
    expect(remote.refusal).toEqual({ code: 'stale', message: refusal('stale').message });
    expect(remote.unanswered).toBeNull();
    // Until the state comes the client knows it is behind, so it sends nothing.
    expect(remote.apply(seat, give).ok).toBe(false);
    room.show(seat);
    expect(room.sent[seat]).toHaveLength(1);
    // The next move starts clean.
    expect(remote.apply(seat, give, 'again')).toEqual({ ok: true });
    expect(remote.refusal).toBeNull();
    expect(room.acts(seat)[1]).toMatchObject({ intentId: 'again', at: room.game.actionCount });
  });

  it.each(['illegal', 'not-your-decision'] as const)(
    '%s: no state follows, so it asks for one',
    (code) => {
      const { room, seat, remote } = roomAt(6, atMain(2));
      const give = remote.view(seat).actions.find((a) => a.type === 'giveDon')!;
      remote.applyMove(seat, [give, give], 'don');
      room.tell(seat, refusal(code));
      expect(remote.unanswered).toBeNull();
      expect(room.sent[seat].slice(1)).toEqual([HELLO]);
      room.show(seat);
      expect(room.sent[seat]).toHaveLength(2);
      expect(remote.apply(seat, give)).toEqual({ ok: true });
    },
  );

  it('one that is about something else leaves the act waiting', () => {
    const { room, seat, remote } = roomAt(6, atMain(2));
    const give = remote.view(seat).actions.find((a) => a.type === 'giveDon')!;
    remote.applyMove(seat, [give, give], 'don');
    for (const code of ['no-rewind', 'not-yet', 'busy'] as const) {
      room.tell(seat, refusal(code));
      expect(remote.refusal?.code).toBe(code);
      expect(remote.unanswered).toMatchObject({ intentId: 'don' });
    }
    while (room.take(seat));
    expect(room.acts(seat)).toHaveLength(2);
  });

  it('a refusal with nothing sent asks for nothing', () => {
    const { room, seat, remote } = roomAt(6, atMain());
    room.tell(seat, refusal('illegal'));
    expect(remote.refusal?.code).toBe('illegal');
    expect(room.sent[seat]).toEqual([]);
  });
});

describe('rewind', () => {
  it('voids an act that was waiting, and the rest of its move', () => {
    const { room, seat, remote } = roomAt(6, atMain(3));
    const give = remote.view(seat).actions.find((a) => a.type === 'giveDon')!;
    remote.apply(seat, give, 'first');
    room.take(seat);
    remote.applyMove(seat, [give, give], 'second');
    // The server goes back before it has seen `second`.
    room.rewind(seat);
    expect(remote.unanswered).toBeNull();
    expect(room.acts(seat)).toHaveLength(2);
    // Done again, it is another move: its id is not the undone one's.
    remote.apply(seat, give);
    const last = room.acts(seat).at(-1)!;
    expect(last.at).toBe(room.game.actionCount);
    expect(['first', 'second']).not.toContain(last.intentId);
  });

  it('voids it too when others were made in its place before the client heard', () => {
    const { room, seat, remote } = roomAt(6, atMain(3));
    const give = remote.view(seat).actions.find((a) => a.type === 'giveDon')!;
    remote.apply(seat, give, 'first');
    room.take(seat);
    remote.applyMove(seat, [give, give], 'second');
    room.game.backToLastDecision(seat);
    room.game.apply(seat, give, 'third');
    room.game.apply(seat, give, 'fourth');
    room.show(seat);
    expect(remote.unanswered).toBeNull();
    expect(room.acts(seat)).toHaveLength(2);
  });

  it('voids it when the count came back to the same number by other moves', () => {
    const { room, seat, remote } = roomAt(6, atMain(3));
    const give = remote.view(seat).actions.find((a) => a.type === 'giveDon')!;
    remote.apply(seat, give, 'first');
    room.take(seat);
    remote.applyMove(seat, [give, give], 'second');
    const { at } = remote.unanswered!;
    room.drop(seat);
    room.rewind(seat);
    room.game.apply(seat, give, 'third');
    expect(room.game.actionCount).toBe(at);
    room.back(seat);
    // Sent again, it would be taken as a move on a position its player has not seen.
    expect(remote.unanswered).toBeNull();
    expect(remote.lost).toMatchObject({ intentId: 'second', at });
    expect(room.acts(seat)).toHaveLength(2);
  });

  it('is asked of the other player, and the ask and its answer are shown', () => {
    const { room, seat, remote } = roomAt(6, atMain());
    remote.askRewind();
    expect(room.sent[seat]).toEqual([{ t: 'rewind-ask' }]);
    const them = room.remote[other(seat)];
    const by = NAMES[seat];
    const ask = () => room.tell(other(seat), { t: 'rewind-asked', by });
    ask();
    expect(them.rewindAsked).toEqual({ by });
    // The same position sent again leaves it open.
    room.show(other(seat));
    expect(them.rewindAsked).toEqual({ by });
    room.tell(other(seat), { t: 'rewind-answered', accept: false });
    expect([them.rewindAsked, them.rewindAnswered]).toEqual([null, { accept: false }]);
    ask();
    expect(them.rewindAnswered).toBeNull();
    // A move ends it.
    remote.apply(
      seat,
      remote.view(seat).actions.find((a) => a.type === 'giveDon')!,
    );
    while (room.take(seat));
    expect(them.rewindAsked).toBeNull();
    room.tell(seat, { t: 'rewind-answered', accept: true });
    expect(remote.rewindAnswered).toEqual({ accept: true });
    remote.askRewind();
    expect(remote.rewindAnswered).toBeNull();
  });
});

describe('a lost connection', () => {
  const giveOf = (remote: RemoteSession, seat: PlayerId) =>
    remote.view(seat).actions.find((a) => a.type === 'giveDon')!;

  it('an act that never arrived is still there to send again, unchanged, and is applied once', () => {
    const { room, seat, remote } = roomAt(6, atMain(2));
    const at = room.game.actionCount;
    room.drop(seat);
    remote.applyMove(seat, [giveOf(remote, seat), giveOf(remote, seat)], 'don');
    room.back(seat);
    const act = remote.unanswered!;
    expect(act).toMatchObject({ intentId: 'don', at });
    room.receive(seat, act);
    // Twice, if the first came through after all.
    room.receive(seat, act);
    while (room.take(seat));
    expect(room.game.actionCount).toBe(at + 2);
    expect([remote.unanswered, remote.lost, remote.stopped]).toEqual([null, null, null]);
  });

  it('an act that was applied is answered by the state that `hello` brings', () => {
    const { room, seat, remote } = roomAt(6, atMain(1));
    remote.apply(seat, giveOf(remote, seat), 'don');
    const act = remote.unanswered!;
    room.drop(seat);
    room.receive(seat, act);
    room.back(seat);
    expect([remote.unanswered, remote.lost, remote.stopped]).toEqual([null, null, null]);
  });

  it('a concede that never arrived is not taken for made because the game went on', () => {
    const { room, seat, remote } = roomAt(6, atMain(1));
    const waiter = other(seat);
    const them = room.remote[waiter];
    room.drop(waiter);
    them.apply(waiter, { type: 'concede', player: waiter }, 'enough');
    const act = them.unanswered;
    remote.apply(seat, giveOf(remote, seat));
    room.take(seat);
    room.back(waiter);
    expect(them.unanswered).toBeNull();
    expect(them.lost).toEqual(act);
    expect(them.lost?.action.type).toBe('concede');
    expect(them.stopped).toBe(MOVE_STOPPED);
    expect(them.over).toBeNull();
    // It can be made again where the game stands now.
    expect(them.apply(waiter, them.lost!.action)).toEqual({ ok: true });
    expect([them.lost, them.stopped]).toEqual([null, null]);
    room.take(waiter);
    expect(them.over).toMatchObject({ result: { winner: seat } });
  });

  it('nor is a move of one act that others replaced after a rewind', () => {
    const { room, seat, remote } = roomAt(6, atMain(3));
    const give = giveOf(remote, seat);
    remote.apply(seat, give, 'first');
    room.take(seat);
    remote.apply(seat, give, 'second');
    room.drop(seat);
    room.rewind(seat);
    for (const id of ['third', 'fourth', 'fifth']) room.game.apply(seat, give, id);
    room.back(seat);
    expect(remote.unanswered).toBeNull();
    expect(remote.lost).toMatchObject({ intentId: 'second' });
    expect(remote.stopped).toBe(MOVE_STOPPED);
  });

  it('nor is the second act of a move, for the sake of the first', () => {
    const { room, seat, remote } = roomAt(6, atMain(3));
    const give = giveOf(remote, seat);
    remote.applyMove(seat, [give, give], 'don');
    room.take(seat);
    room.drop(seat);
    room.game.apply(seat, give, 'elsewhere');
    room.back(seat);
    expect(remote.lost).toEqual(room.acts(seat)[1]);
    expect([remote.unanswered, remote.stopped]).toEqual([null, MOVE_STOPPED]);
  });

  it('an act the server took after all is not lost, whatever a late `stale` was about', () => {
    const { room, seat, remote } = roomAt(6, atMain(3));
    const give = giveOf(remote, seat);
    remote.apply(seat, give, 'one');
    // Meant for something sent before it.
    room.tell(seat, refusal('stale'));
    expect(remote.lost).toMatchObject({ intentId: 'one' });
    room.take(seat);
    expect([remote.lost, remote.refusal, remote.stopped]).toEqual([null, null, null]);
    // Of a move of more acts the rest was not sent, and it says so.
    remote.applyMove(seat, [give, give], 'two');
    room.tell(seat, refusal('stale'));
    room.take(seat);
    expect([remote.lost, remote.refusal, remote.stopped]).toEqual([null, null, MOVE_STOPPED]);
    expect(room.acts(seat)).toHaveLength(2);
  });

  it('a request to go back that was answered while the connection was lost is over', () => {
    const { room, seat, remote } = roomAt(6, atMain(1));
    const asked = other(seat);
    const them = room.remote[asked];
    remote.askRewind();
    room.take(seat);
    expect(them.rewindAsked).toEqual({ by: NAMES[seat] });
    room.drop(asked);
    // Its player answered on another device.
    room.receive(asked, { t: 'rewind-answer', accept: false });
    room.back(asked);
    expect(them.rewindAsked).toBeNull();
    // One that is still open comes again.
    remote.askRewind();
    room.take(seat);
    room.drop(asked);
    room.back(asked);
    expect(them.rewindAsked).toEqual({ by: NAMES[seat] });
  });

  it('a refused act is not in the game either', () => {
    const { room, seat, remote } = roomAt(6, atMain(1));
    remote.apply(seat, giveOf(remote, seat), 'late');
    room.game.apply(seat, giveOf(remote, seat), 'elsewhere');
    room.take(seat);
    expect(remote.refusal?.code).toBe('stale');
    expect(remote.lost).toMatchObject({ intentId: 'late' });
  });

  it('a player who asked to go back and returns is told of their own request as their own', () => {
    const { room, seat, remote } = roomAt(6, atMain(1));
    remote.askRewind();
    room.take(seat);
    const them = room.remote[other(seat)];
    expect(them.rewindAsked).toEqual({ by: NAMES[seat] });
    expect(them.ownRewindAsk).toBe(false);
    room.drop(seat);
    room.back(seat);
    expect([remote.rewindAsked, remote.ownRewindAsk]).toEqual([null, true]);
    room.receive(other(seat), { t: 'rewind-answer', accept: false });
    expect([remote.ownRewindAsk, them.rewindAsked]).toEqual([false, null]);
    expect(remote.rewindAnswered).toEqual({ accept: false });
  });

  it('whichever comes first, the names or the request', () => {
    const { room, seat } = roomAt(6, atMain(1));
    for (const asker of SEATS) {
      const fresh = new RemoteSession(lookup, seat, () => undefined, { id: 'g', hello: HELLO });
      fresh.receive({ t: 'rewind-asked', by: NAMES[asker] });
      // Whose it is cannot be said yet.
      expect([fresh.rewindAsked, fresh.ownRewindAsk]).toEqual([null, false]);
      fresh.receive({ t: 'state', seat, snapshot: wire(snapshotOf(room, seat)) });
      expect([fresh.rewindAsked, fresh.ownRewindAsk]).toEqual(
        asker === seat ? [null, true] : [{ by: NAMES[asker] }, false],
      );
    }
  });
});

describe('around the game', () => {
  const waiting = { t: 'waiting', for: 'Ana', connected: false, since: 1, now: 2 } as const;

  it('waiting holds until another position, or the end', () => {
    const { room, seat, remote } = roomAt(6, atMain());
    const them = room.remote[other(seat)];
    const start = them.version;
    room.tell(other(seat), waiting);
    expect(them.waiting).toEqual(waiting);
    expect(them.version).toBe(start + 1);
    room.tell(other(seat), { ...waiting, connected: true });
    expect(them.waiting?.connected).toBe(true);
    room.show(other(seat));
    expect(them.waiting).not.toBeNull();
    remote.apply(
      seat,
      remote.view(seat).actions.find((a) => a.type === 'giveDon')!,
    );
    room.take(seat);
    expect(them.waiting).toBeNull();
  });

  it('over: the record is there then, and not before', () => {
    const { room, seat, remote } = roomAt(6, atMain(2));
    const them = room.remote[other(seat)];
    const give = remote.view(seat).actions.find((a) => a.type === 'giveDon')!;
    remote.applyMove(seat, [give, give]);
    room.tell(other(seat), waiting);
    room.tell(other(seat), { t: 'rewind-asked', by: 'Ana' });
    expect(() => remote.exportRecord()).toThrow('friend game');
    const record = room.game.exportRecord();
    const over = { t: 'over', result: { draw: 'bothLost' }, reason: 'ended', record } as const;
    for (const p of SEATS) {
      const { version } = room.remote[p];
      room.tell(p, over);
      expect(room.remote[p].version).toBe(version + 1);
      expect(room.remote[p].over).toEqual(wire(over));
      expect(room.remote[p].exportRecord()).toEqual(wire(record));
      expect(room.remote[p].decider()).toBeNull();
    }
    expect([them.waiting, them.rewindAsked, remote.unanswered]).toEqual([null, null, null]);
    expect(remote.whyNot(seat, give)).toEqual({ text: 'The game is over.' });
    expect(remote.apply(seat, give).ok).toBe(false);
    expect(room.sent[seat]).toHaveLength(1);
    room.tell(seat, { t: 'rematch-ready', game: 'game-2' });
    expect(remote.rematch).toBe('game-2');
  });

  it('a game that was ended is over in the view too, and asks nothing more', () => {
    const { room, seat, remote } = roomAt(6, atMain());
    const over = {
      t: 'over',
      result: { draw: 'bothLost' },
      reason: 'ended',
      record: room.game.exportRecord(),
    } as const;
    room.tell(seat, over);
    const ended = {
      ...wire(room.game.view(seat)),
      result: over.result,
      decision: null,
      actions: [],
    };
    expect(remote.view(seat)).toEqual(ended);
    expect(remote.view(seat)).toBe(remote.view(seat));
    // A player who comes back is sent the state first.
    room.show(seat);
    expect(remote.view(seat)).toEqual(ended);
  });

  it('is busy while an act is on its way, and until the position it was refused at is known', () => {
    const { room, seat, remote } = roomAt(6, atMain());
    expect(remote.busy).toBe(false);
    remote.apply(
      seat,
      remote.view(seat).actions.find((a) => a.type === 'giveDon')!,
    );
    expect(remote.busy).toBe(true);
    room.tell(seat, refusal('stale'));
    expect(remote.busy).toBe(true);
    room.show(seat);
    expect(remote.busy).toBe(false);
  });

  it('a move that wins the game is not said to have stopped', () => {
    const { room, seat, remote } = roomAt(6, atMain());
    const concede: Action = { type: 'concede', player: seat };
    remote.applyMove(seat, [concede, concede]);
    while (room.take(seat));
    expect([remote.stopped, remote.unanswered, remote.decider()]).toEqual([null, null, null]);
  });

  it('cancelled before the start', () => {
    const { p1 } = new Room(serverGame(1)).remote;
    expect(p1.cancelled).toBe(false);
    p1.receive({ t: 'cancelled' });
    expect(p1.cancelled).toBe(true);
    expect(p1.apply('p1', { type: 'concede', player: 'p1' }).ok).toBe(false);
  });

  it('a listener that left hears nothing more', () => {
    const { p1 } = new Room(serverGame(1)).remote;
    const heard = vi.fn();
    const off = p1.subscribe(heard);
    p1.receive({ t: 'rewind-asked', by: 'Ben' });
    off();
    p1.receive({ t: 'rewind-answered', accept: false });
    expect(heard).toHaveBeenCalledTimes(1);
  });
});

it('two clients that know only their own snapshots play whole games to the end', () => {
  for (let seed = 40; seed < 44; seed++) {
    const room = new Room(serverGame(seed));
    let rng = seed;
    for (let i = 0; room.game.decider(); i++) {
      const seat = room.remote.p1.decider()!;
      expect(room.remote.p2.decider()).toBe(seat);
      const remote = room.remote[seat];
      const actions = without('concede', remote.view(seat).actions);
      rng = (rng * 1103515245 + 12345) % 2147483648;
      const action = actions[rng % actions.length]!;
      expect(remote.apply(seat, action, `m${i}`)).toEqual({ ok: true });
      while (room.take(seat));
      expect(remote.refusal).toBeNull();
      if (i === 40) room.rewind(seat);
    }
    expect(room.remote.p1.view('p1').result).toEqual(room.game.view('p1').result);
  }
});
