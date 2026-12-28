import { evictDurableObject, runInDurableObject } from 'cloudflare:test';
import { env, exports } from 'cloudflare:workers';
import type { Action, GameSetup } from '@optcg/engine';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GameSession, type SessionRecord } from '../../app/src/session/index.ts';
import { ready } from '../src/cards.ts';
import { groupHash } from '../src/group-secret.ts';
import type { GameClientMsg } from '../src/protocol.ts';
import { REFUSALS } from '../src/refusals.ts';
import { snapshotFor } from '../src/snapshot.ts';
import {
  actOf,
  Client,
  endRooms,
  everything,
  FakeGroup,
  intent,
  metaDeck,
  NAMES,
  newRoom,
  other,
  playOn,
  random,
  stamp,
  startGame,
  step,
  stored,
  TOKENS,
  type Room,
  type Table,
} from './support/room.ts';
import { until } from './support/socket.ts';

beforeEach(() => void FakeGroup.install());
afterEach(endRooms);

/** The session a rebuild from storage gives, built here apart from the room. */
async function fromStorage(room: Room): Promise<GameSession> {
  const get = async <T>(k: string) => (await stored<T>(room, k))!;
  return GameSession.fromRecord(await ready, {
    versions: await get('versions'),
    start: { setup: await get('setup') },
    actions: await get('actions'),
    snapshots: [],
    seats: { p1: 'human', p2: 'human' },
    rewinds: await get('rewinds'),
    auto: await get('auto'),
  } as SessionRecord);
}

describe('GameRoom: starting', () => {
  it('starts once both decks are legal and sends each seat its own snapshot', async () => {
    const room = await newRoom();
    const p1 = await Client.join(room.id, 'p1');
    const p2 = await Client.join(room.id, 'p2');
    p1.send({ t: 'deck', deck: metaDeck(0) });
    await p1.quiet();
    await p2.quiet();
    p2.send({ t: 'deck', deck: metaDeck(1) });
    const [a, b] = [await p1.next(), await p2.next()];
    expect(a).toMatchObject({ t: 'state', seat: 'p1' });
    expect(b).toMatchObject({ t: 'state', seat: 'p2' });
    const session = await fromStorage(room);
    expect(a).toEqual({ t: 'state', seat: 'p1', snapshot: snapshotFor(session, 'p1', NAMES) });
    expect(b).toEqual({ t: 'state', seat: 'p2', snapshot: snapshotFor(session, 'p2', NAMES) });
    expect(await stored(room, 'group')).toBe(await groupHash(env.GROUP_SECRET));
    expect(await stored(room, 'createdAt')).toBeTypeOf('number');
  });

  it('refuses a deck that is not legal in the format, and takes a legal one after it', async () => {
    const room = await newRoom();
    const p1 = await Client.join(room.id, 'p1');
    const p2 = await Client.join(room.id, 'p2');
    p2.send({ t: 'deck', deck: metaDeck(1) });
    const good = metaDeck(0);
    const bad = [
      { ...good, main: good.main.slice(1) },
      { ...good, main: [...good.main.slice(1), 'OP99-999'] },
      { ...good, leader: 'nobody' },
      { leader: 7, main: good.main },
      { ...good, main: [...good.main.slice(1), { id: 1 }] },
      { ...good, main: 'all of them' },
      null,
    ];
    for (const deck of bad) {
      p1.sendRaw(JSON.stringify({ t: 'deck', deck }));
      expect(await p1.refused('bad-deck')).toBe(REFUSALS['bad-deck']);
    }
    expect(await stored(room, 'setup')).toBeUndefined();
    p1.send({ t: 'deck', deck: good });
    await p1.state();
    await p2.state();
  });

  it('checks a sealed game by the sealed rules', async () => {
    const room = await newRoom({ format: 'sealed' });
    const p1 = await Client.join(room.id, 'p1');
    p1.send({ t: 'deck', deck: metaDeck(0) });
    await p1.refused('bad-deck');
  });

  it('a deck sent once the game runs changes nothing and answers the state', async () => {
    const t = await startGame();
    const setup = await stored(t, 'setup');
    t.p1.send({ t: 'deck', deck: metaDeck(2) });
    expect(await t.p1.state()).toEqual(t.now.p1);
    expect(await stored(t, 'setup')).toEqual(setup);
    await t.p2.quiet();
  });

  it('keeps a deck sent before the room slept', async () => {
    const room = await newRoom();
    const p1 = await Client.join(room.id, 'p1');
    p1.send({ t: 'deck', deck: metaDeck(0) });
    await p1.quiet();
    await evictDurableObject(room.stub);
    const p2 = await Client.join(room.id, 'p2');
    p2.send({ t: 'deck', deck: metaDeck(1) });
    await p2.state();
    await p1.state();
  });

  it('gives every game its own 128-bit entropy', async () => {
    const setups = [];
    for (let i = 0; i < 2; i++) setups.push((await stored<GameSetup>(await startGame(), 'setup'))!);
    for (const s of setups) expect(s.entropy).toMatch(/^[0-9a-f]{32}$/);
    expect(setups[0]!.entropy).not.toBe(setups[1]!.entropy);
    expect(setups[0]!.seed).not.toBe(setups[1]!.seed);
  });
});

describe('GameRoom: who may speak', () => {
  it('refuses a token that holds no seat', async () => {
    const t = await startGame();
    const c = await Client.open(t.id);
    c.send({ t: 'hello', token: 'someone-else', stamp: stamp() });
    expect(await c.refused('not-a-player')).toBe(REFUSALS['not-a-player']);
    c.sendRaw(JSON.stringify({ t: 'hello', stamp: stamp() }));
    await c.refused('not-a-player');
    // Still nobody: neither moves nor decks, and no state when the players move on.
    c.send(actOf({ type: 'concede', player: 'p1' }, t.now.p1.actionCount));
    await c.refused('not-a-player');
    c.send({ t: 'deck', deck: metaDeck(0) });
    await c.refused('not-a-player');
    await step(t);
    await c.quiet();
  });

  it('refuses another build before showing it anything', async () => {
    const t = await startGame();
    for (const s of [
      { ...stamp(), engine: '0.0.1' },
      { ...stamp(), data: 'old' },
      { ...stamp(), protocol: 0 },
      null,
    ]) {
      const c = await Client.open(t.id);
      c.sendRaw(JSON.stringify({ t: 'hello', token: TOKENS.p1, stamp: s }));
      expect(await c.refused('update-required')).toBe(REFUSALS['update-required']);
      c.send(actOf({ type: 'concede', player: 'p1' }, t.now.p1.actionCount));
      await c.refused('not-a-player');
    }
  });

  it('sends every device of a seat that seat’s state', async () => {
    const t = await startGame();
    const ipad = await Client.join(t.id, 'p1');
    expect(await ipad.state()).toEqual(t.now.p1);
    await step(t);
    expect(await ipad.state()).toEqual(t.now.p1);
  });

  it('cannot be initialized, or made, from outside the Worker', async () => {
    const t = await startGame();
    const at = (path: string, init?: RequestInit) =>
      exports.default.fetch(`https://friends.test${path}`, init);
    const body = JSON.stringify({ seats: {}, group: 'x', format: 'standard' });
    const upgrade = { headers: { Upgrade: 'websocket' } };
    for (const path of [
      '/init',
      `/game/${t.id}/init`,
      `/game/${t.id}/../init`,
      `/game/${t.id}%2Finit`,
      '/game/init',
    ]) {
      const res = await at(path, { method: 'POST', body });
      expect(res.status, path).toBeGreaterThanOrEqual(400);
      expect((await at(path, { method: 'POST', body, ...upgrade })).status, path).toBe(404);
    }
    expect((await at(`/game/${t.id}`)).status).toBe(426);
    expect((await at(`/game/${t.id}`, { method: 'POST', body })).status).toBe(404);
    expect((await at('/game/anything', upgrade)).status).toBe(404);
    // Only the server can make an id. A room with no game, as a deleted one is, says it is over.
    expect((await at(`/game/${'0'.repeat(64)}`, upgrade)).status).toBe(404);
    await (await Client.join(env.GAME.newUniqueId().toString(), 'p1')).refused('over');
    // And a second init, even from inside, never replaces the seats.
    const again = await t.stub.fetch('https://game/init', { method: 'POST', body });
    expect(again.status).toBe(409);
    expect(await stored(t, 'seats')).toMatchObject({ p1: { name: 'Ana' }, p2: { name: 'Ben' } });
  });
});

describe('GameRoom: playing', () => {
  it('applies a legal act and sends both seats new snapshots', async () => {
    const t = await startGame();
    const before = t.now.p1.actionCount;
    const { seat, msg } = await step(t);
    for (const p of ['p1', 'p2'] as const) {
      expect(t.now[p].actionCount).toBeGreaterThan(before);
      expect(t.now[p].log.moves[0]).toMatchObject({
        player: seat,
        intentId: (msg as { intentId: string }).intentId,
      });
      expect(t.now[p]).toEqual(snapshotFor(await fromStorage(t), p, NAMES));
    }
  });

  it('refuses an act from the seat that is not deciding', async () => {
    const t = await startGame();
    const waiting = other(t.now.p1.decider!);
    const actions = await stored(t, 'actions');
    t[waiting].send(
      actOf({ type: 'mulligan', redraw: true, player: waiting }, t.now.p1.actionCount),
    );
    expect(await t[waiting].refused('not-your-decision')).toBe(REFUSALS['not-your-decision']);
    // Nor by claiming to be the other player.
    const theirs = t.now[other(waiting)].view.actions[0]!;
    t[waiting].send(actOf(theirs, t.now.p1.actionCount));
    await t[waiting].refused('not-your-decision');
    expect(await stored(t, 'actions')).toEqual(actions);
    await t.p1.quiet();
    await t.p2.quiet();
  });

  it('refuses an act whose at is behind actionCount', async () => {
    const t = await startGame();
    await playOn(t, 3);
    const seat = t.now.p1.decider!;
    const { view, actionCount } = t.now[seat];
    for (const at of [actionCount - 1, actionCount + 1]) {
      t[seat].send(actOf(view.actions[0]!, at));
      expect(await t[seat].refused('stale')).toBe(REFUSALS.stale);
      expect(await t[seat].state()).toEqual(t.now[seat]);
    }
    await t[other(seat)].quiet();
  });

  it('ignores an intentId it already applied', async () => {
    const t = await startGame();
    const { seat, msg } = await step(t);
    // The same message again (a resend after a lost connection): applied once, answered in sync.
    t[seat].send(msg);
    expect(await t[seat].state()).toEqual(t.now[seat]);
    await t[other(seat)].quiet();
    // Also after the room slept, and after the game moved on.
    await playOn(t, 3);
    await evictDurableObject(t.stub);
    t[seat].send(msg);
    expect(await t[seat].state()).toEqual(t.now[seat]);
    await t[other(seat)].quiet();
  });

  it('two copies in the same breath apply once', async () => {
    const t = await startGame();
    const seat = t.now.p1.decider!;
    const msg = actOf(t.now[seat].view.actions[0]!, t.now[seat].actionCount);
    t[seat].send(msg);
    t[seat].send(msg);
    const first = await t[seat].state();
    expect(await t[seat].state()).toEqual(first);
    expect(first.log.moves.filter((m) => !m.auto)).toHaveLength(1);
  });

  it('applies every action of a move that spans several, under one intentId', async () => {
    const t = await startGame();
    // On to a Main Phase with DON!! to give twice.
    const gives = () => {
      const p = t.now.p1.decider;
      if (!p || t.now[p].view.decision?.kind !== 'main') return [];
      return t.now[p].view.don[p].active >= 2
        ? t.now[p].view.actions.filter((a) => a.type === 'giveDon')
        : [];
    };
    for (let i = 0; i < 200 && gives().length === 0; i++)
      await step(t, (a) => a.find((x) => x.type === 'endTurn') ?? a[0]!);
    const target = gives()[0] as Extract<Action, { type: 'giveDon' }>;
    const id = intent();
    const same = (a: Action[]) =>
      a.find((x) => x.type === 'giveDon' && x.target === target.target)!;
    const { seat } = await step(t, same, id);
    await step(t, same, id);
    const last = t.now[seat].log.moves.at(-1)!;
    expect(last).toMatchObject({ player: seat, intentId: id });
    expect(last.end - last.start).toBe(2);
  });

  it('one seat’s intentId means nothing to the other seat', async () => {
    const t = await startGame();
    // Each seat's first own moves, all under the same id.
    const seats: string[] = [];
    for (let i = 0; i < 40 && new Set(seats).size < 2; i++)
      seats.push((await step(t, (a) => a[0]!, 'same')).seat);
    expect(new Set(seats).size).toBe(2);
    const { moves } = t.now.p1.log;
    for (const m of moves)
      for (let i = m.start; i < m.end; i++)
        expect((await stored<Action[]>(t, 'actions'))![i]!.player).toBe(m.player);
    // A resend by one seat of what the other seat applied is not taken for a duplicate.
    const actions = (await stored<Action[]>(t, 'actions'))!;
    const at = actions.findLastIndex((a) => a.intentId === 'same');
    const thief = other(actions[at]!.player);
    t[thief].send(actOf({ type: 'endTurn', player: thief }, at, 'same'));
    await t[thief].refused('stale');
    await t[thief].state();
  });

  it('another action under an applied intentId and at is stale, not taken for a resend', async () => {
    const t = await startGame();
    const { seat, msg } = await step(t);
    const { action, at, intentId } = msg as Extract<GameClientMsg, { t: 'act' }>;
    const actions = await stored(t, 'actions');
    t[seat].send(actOf({ type: 'concede', player: seat }, at, intentId));
    expect(await t[seat].refused('stale')).toBe(REFUSALS.stale);
    expect(await t[seat].state()).toEqual(t.now[seat]);
    expect(await stored(t, 'actions')).toEqual(actions);
    // The same action with its fields in another order is still the same action.
    const turned = Object.fromEntries(Object.entries(action).reverse()) as unknown as Action;
    t[seat].send(actOf(turned, at, intentId));
    expect(await t[seat].state()).toEqual(t.now[seat]);
  });

  it('logs a fixed line when the engine fails on a move it offered, and none for an illegal one', async () => {
    const t = await startGame();
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    const seat = t.now.p1.decider!;
    const at = t.now[seat].actionCount;
    t[seat].send(actOf({ type: 'playCard', card: 'h0', player: seat }, at));
    await t[seat].refused('illegal');
    expect(log).not.toHaveBeenCalled();
    await runInDurableObject(t.stub, async (room) => {
      const { session } = room as unknown as { session: GameSession };
      vi.spyOn(session, 'apply').mockReturnValueOnce({ ok: false, error: 'broke on $secret' });
    });
    t[seat].send(actOf(t.now[seat].view.actions[0]!, at));
    expect(await t[seat].refused('illegal')).toBe(REFUSALS.illegal);
    expect(log.mock.calls).toEqual([['GameRoom: the engine failed on a move it offered']]);
    await step(t);
  });

  it('remembers the last 50 applied intents of each seat', async () => {
    let t = await startGame();
    const applied = { p1: 0, p2: 0 };
    while (Math.max(applied.p1, applied.p2) <= 50) {
      if (!t.now.p1.decider) {
        // A short game: try another.
        t = await startGame();
        applied.p1 = applied.p2 = 0;
      }
      applied[(await step(t, random)).seat]++;
    }
    const intents = (await stored<Record<'p1' | 'p2', unknown[]>>(t, 'intents'))!;
    for (const p of ['p1', 'p2'] as const)
      expect(intents[p]).toHaveLength(Math.min(applied[p], 50));
  });

  it('refuses an illegal act in fixed words, and changes nothing', async () => {
    const t = await startGame();
    const seat = t.now.p1.decider!;
    const at = t.now[seat].actionCount;
    const legal = t.now[seat].view.actions[0]!;
    const bad: unknown[] = [
      { type: 'playCard', card: 'h000000000000', player: seat },
      { type: 'playCard', card: { toString: 'x' }, player: seat },
      { type: 'nonsense' },
      { type: '__proto__' },
      { type: 'constructor' },
      { type: 'pick', choice: { from: 'given', card: 'x'.repeat(5000) } },
      { type: 'pick', choice: null },
      'endTurn',
      null,
      [],
    ];
    for (const action of bad) {
      t[seat].sendRaw(JSON.stringify({ t: 'act', action, intentId: intent(), at }));
      expect(await t[seat].refused('illegal'), JSON.stringify(action)).toBe(REFUSALS.illegal);
    }
    for (const intentId of ['', 'x'.repeat(41), 'a b', '<b>', 7, null, undefined]) {
      t[seat].sendRaw(JSON.stringify({ t: 'act', action: legal, intentId, at }));
      await t[seat].refused('illegal');
    }
    for (const badAt of [-1, 0.5, '0', null]) {
      t[seat].sendRaw(JSON.stringify({ t: 'act', action: legal, intentId: intent(), at: badAt }));
      await t[seat].refused('illegal');
    }
    expect(await stored(t, 'actions')).toHaveLength(at);
    await step(t);
  });

  it('records only the fields an action has', async () => {
    const t = await startGame();
    const at = t.now.p1.actionCount;
    await step(t, (a) => ({ ...a[0]!, note: 'hello', player: 'p9' }) as unknown as Action, 'clean');
    const saved = (await stored<Record<string, unknown>[]>(t, 'actions'))![at]!;
    expect(saved).not.toHaveProperty('note');
    expect(saved).toMatchObject({ intentId: 'clean' });
    expect(['p1', 'p2']).toContain(saved.player);
  });

  it('ignores what is not a message, and what is too long, and plays on', async () => {
    const t = await startGame();
    for (const raw of [
      '',
      'not json',
      'null',
      '[]',
      '7',
      '{}',
      '{"t":"over"}',
      '{"t":["act"]}',
      '['.repeat(9000),
      JSON.stringify({ t: 'hello', token: 'x'.repeat(100_000), stamp: stamp() }),
    ])
      t.p1.sendRaw(raw);
    t.p1.sendRaw(new ArrayBuffer(64));
    await t.p1.quiet();
    await step(t);
  });

  it('a player may concede out of turn; then the game is over', async () => {
    const t = await startGame();
    const quitter = other(t.now.p1.decider!);
    t[quitter].send(actOf({ type: 'concede', player: quitter }, t.now.p1.actionCount));
    t.now = { p1: await t.p1.state(), p2: await t.p2.state() };
    for (const p of ['p1', 'p2'] as const) {
      expect(t.now[p].decider).toBeNull();
      expect(t.now[p].view.result).toEqual({ winner: other(quitter), reason: 'concede' });
      expect(await t[p].get('over')).toMatchObject({
        reason: 'rules',
        result: { winner: other(quitter), reason: 'concede' },
      });
    }
    t.p1.send(actOf({ type: 'endTurn', player: 'p1' }, t.now.p1.actionCount));
    expect(await t.p1.refused('over')).toBe(REFUSALS.over);
  });
});

describe('GameRoom: sleeping and waking', () => {
  it('rebuilds after eviction', async () => {
    const t = await startGame();
    await playOn(t, 60);
    await evictDurableObject(t.stub, { webSockets: 'close' });
    const [a, b] = [await Client.join(t.id, 'p1'), await Client.join(t.id, 'p2')];
    expect(await a.state()).toEqual(t.now.p1);
    expect(await b.state()).toEqual(t.now.p2);
    // And the game goes on from there.
    await step({ ...t, p1: a, p2: b });
  });

  it('a sleeping room’s open sockets keep their seats', async () => {
    const t = await startGame();
    await playOn(t, 10);
    await evictDurableObject(t.stub);
    await step(t);
    expect(t.now.p1).toEqual(snapshotFor(await fromStorage(t), 'p1', NAMES));
  });

  /** Puts the room to sleep, changes what it saved, and says what a returning player is told. */
  async function wakeWith(t: Table, change: (s: DurableObjectStorage) => Promise<void>) {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    await evictDurableObject(t.stub, { webSockets: 'close' });
    await runInDurableObject(t.stub, (_r, state) => change(state.storage));
    // Every return gets the same answer on a socket that stays open. Only the first looks into it.
    for (let i = 0; i < 2; i++) {
      const c = await Client.join(t.id, 'p1');
      expect(await c.get('over')).toMatchObject({ reason: 'updated' });
      await c.quiet();
    }
    return log.mock.calls;
  }
  const breakAnAction = async (s: DurableObjectStorage) => {
    const actions = (await s.get<Action[]>('actions'))!;
    const broken: Action = { type: 'playCard', card: '$gone', player: 'p1' };
    await s.put('actions', [broken, ...actions.slice(1)]);
  };
  const UNPLAYABLE = ['GameRoom: a saved game does not replay'];

  it.each(['scripts', 'cards'] as const)(
    'does not replay a game whose %s changed, even where an action no longer applies',
    async (part) => {
      const t = await startGame();
      await playOn(t, 5);
      const logged = await wakeWith(t, async (s) => {
        const v = (await s.get<SessionRecord['versions']>('versions'))!;
        await s.put('versions', { ...v, [part]: `${part}-of-another-build` });
        await breakAnAction(s);
      });
      // Told apart before any replay: nothing failed.
      expect(logged).toEqual([]);
    },
  );

  it('a game that does not replay under its own versions is over, not a dropped socket', async () => {
    const t = await startGame();
    await playOn(t, 5);
    expect(await wakeWith(t, breakAnAction)).toEqual([UNPLAYABLE]);
  });

  it('a game whose deck no longer validates is over, not a dropped socket', async () => {
    const t = await startGame();
    const logged = await wakeWith(t, async (s) => {
      const setup = (await s.get<GameSetup>('setup'))!;
      const p1 = { ...setup.decks.p1, main: setup.decks.p1.main.slice(1) };
      await s.put('setup', { ...setup, decks: { ...setup.decks, p1 } });
    });
    expect(logged).toEqual([UNPLAYABLE]);
  });

  it('a failed storage read is not taken for an unplayable game: the player can retry', async () => {
    const t = await startGame();
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    await evictDurableObject(t.stub, { webSockets: 'close' });
    await runInDurableObject(t.stub, (room) => {
      const r = (room as unknown as { store: { read(key: string): unknown } }).store;
      const read = r.read.bind(r);
      let failed = false;
      vi.spyOn(r, 'read').mockImplementation((key) => {
        if (key !== 'actions' || failed) return read(key);
        failed = true;
        throw new Error('storage is away');
      });
    });
    const c = await Client.join(t.id, 'p1');
    await until(() => expect(c.closed).toBe(true));
    expect(c.raw).toEqual([]);
    expect(log.mock.calls).toEqual([['GameRoom: a message failed']]);
    expect(await (await Client.join(t.id, 'p1')).state()).toEqual(t.now.p1);
  });

  it('a move that could not be saved is not shown, and not kept', async () => {
    const t = await startGame();
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    const seat = t.now.p1.decider!;
    const msg = actOf(t.now[seat].view.actions[0]!, t.now[seat].actionCount);
    const game = async () => {
      // Not part of the game: when a player was last here, and what the other was told of that.
      const { seen: _s, clock: _c, ...rest } = await everything(t);
      return rest;
    };
    const saved = await game();
    // A write in the middle of the move's transaction fails, after others went in.
    const puts: string[] = [];
    await runInDurableObject(t.stub, (_r, state) => {
      const proto = Object.getPrototypeOf(state.storage.kv) as SyncKvStorage;
      const put = proto.put;
      vi.spyOn(proto, 'put').mockImplementation(function (this: SyncKvStorage, key, value) {
        puts.push(key);
        if (key === 'auto' && puts.length === 4) throw new Error('disk full: $secret');
        put.call(this, key, value);
      });
    });
    t[seat].send(msg);
    for (const p of ['p1', 'p2'] as const) await until(() => expect(t[p].closed).toBe(true));
    expect(puts.slice(0, 4)).toEqual(['seen', 'intents', 'actions', 'auto']);
    expect(t[other(seat)].raw.filter((m) => m.startsWith('{"t":"state"'))).toHaveLength(1);
    expect(await game()).toEqual(saved);
    // The line is fixed: the error may hold a hidden card's id.
    expect(log.mock.calls).toEqual([['GameRoom: a message failed']]);
    // The player comes back to the position before it, sends it again, and it applies once.
    const back = await Client.join(t.id, seat);
    expect(await back.state()).toEqual(t.now[seat]);
    back.send(msg);
    expect((await back.state()).log.moves.filter((m) => !m.auto)).toHaveLength(1);
  });

  it('a failure after a move was saved brings both players back, to the end if it ended the game', async () => {
    const t = await startGame();
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    const stranger = await Client.open(t.id);
    await runInDurableObject(t.stub, (room) => {
      vi.spyOn(room as unknown as { showAll(): void }, 'showAll').mockImplementationOnce(() => {
        throw new Error('broke on $secret');
      });
    });
    t.p1.send(actOf({ type: 'concede', player: 'p1' }, t.now.p1.actionCount));
    for (const p of ['p1', 'p2'] as const) {
      await until(() => expect(t[p].closed).toBe(true));
      const back = await Client.join(t.id, p);
      expect((await back.state()).view.result).toEqual({ winner: 'p2', reason: 'concede' });
      expect(await back.get('over')).toMatchObject({ reason: 'rules' });
    }
    expect(log.mock.calls).toEqual([['GameRoom: a message failed']]);
    await stranger.quiet();
  });

  it('a hello that fails closes only its own socket, so the other’s wait goes on', async () => {
    const t = await startGame();
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    const seat = t.now.p1.decider!;
    const waiting = other(seat);
    const here = await stored(t, 'here');
    await runInDurableObject(t.stub, (room) => {
      const r = room as unknown as { show(ws: WebSocket, seat: string): void };
      const show = r.show.bind(room);
      vi.spyOn(r, 'show').mockImplementation((ws, p) => {
        if (p === seat) throw new Error('broke on $secret');
        show(ws, p);
      });
    });
    for (let i = 0; i < 2; i++) {
      const back = await Client.join(t.id, seat);
      await until(() => expect(back.closed).toBe(true));
    }
    // Neither the other player nor this one's other device missed anything.
    await t[waiting].quiet();
    await t[seat].quiet();
    expect(await stored(t, 'here')).toEqual(here);
    expect(log.mock.calls).toEqual(Array(2).fill(['GameRoom: a message failed']));
  });

  it('a hello that ends the game and then fails brings everyone back to the end', async () => {
    const t = await startGame();
    vi.spyOn(console, 'error').mockImplementation(() => {});
    // Another build now, with both players still connected.
    await evictDurableObject(t.stub);
    const versions = (await stored<object>(t, 'versions'))!;
    const fail = () =>
      runInDurableObject(t.stub, (room, s) => {
        s.storage.kv.put('versions', { ...versions, engine: '0.0.1' });
        vi.spyOn(room as unknown as { overMsg(): void }, 'overMsg').mockImplementationOnce(() => {
          throw new Error('broke on $secret');
        });
      });
    await fail();
    const device = await Client.join(t.id, 'p1');
    for (const c of [device, t.p1, t.p2]) await until(() => expect(c.closed).toBe(true));
    const back = await Client.join(t.id, 'p2');
    expect(await back.get('over')).toMatchObject({ reason: 'updated' });
    // From then on a hello that fails concerns nobody else again.
    await fail();
    const again = await Client.join(t.id, 'p1');
    await until(() => expect(again.closed).toBe(true));
    await back.quiet();
  });
});

describe('GameRoom: automatic answers', () => {
  /** Plays until something was skipped automatically. */
  async function untilSkipped(t: Table): Promise<void> {
    for (let i = 0; i < 400 && t.now.p1.decider; i++) {
      await step(t, random);
      if (t.now.p1.log.moves.some((m) => m.auto)) return;
    }
    throw new Error('nothing was skipped');
  }

  it('skips what hotseat skips, so no window with one public answer is ever asked', async () => {
    const t = await startGame();
    await untilSkipped(t);
    for (let i = 0; i < 60 && t.now.p1.decider; i++) {
      const s = await fromStorage(t);
      expect(s.autoSkip(true)).toBeNull();
      await step(t, random);
    }
  });

  it('still asks where skipping would tell the other player something hidden', async () => {
    let t = await startGame();
    let asked = 0;
    for (let i = 0; i < 1000 && asked < 3; i++) {
      // A game may end before it has three such windows: go on in another.
      if (!t.now.p1.decider) t = await startGame();
      // Alone at the device this would be skipped (no Counter in hand, no [Trigger] to use); here the
      // room must wait for the player, whose opponent sees only that they are deciding.
      if ((await fromStorage(t)).autoSkip(false)) {
        asked++;
        const { decider } = t.now.p1;
        expect(t.now[decider!].view.actions.length).toBeGreaterThan(0);
        expect(t.now[other(decider!)].view.actions).toEqual([]);
      }
      await step(t, random);
    }
    expect(asked).toBe(3);
  });

  it('keeps them, marked, through a rebuild', async () => {
    const t = await startGame();
    await untilSkipped(t);
    const auto = (await stored<number[]>(t, 'auto'))!;
    const marked = t.now.p1.log.moves.filter((m) => m.auto).map((m) => m.start);
    expect(auto).toEqual(marked);
    expect((await fromStorage(t)).exportRecord().auto).toEqual(auto);
    await evictDurableObject(t.stub, { webSockets: 'close' });
    expect(await (await Client.join(t.id, 'p2')).state()).toEqual(t.now.p2);
  });

  it('saves a move together with the skips after it', async () => {
    const t = await startGame();
    await untilSkipped(t);
    expect(await stored(t, 'actions')).toHaveLength(t.now.p1.actionCount);
  });
});

describe('GameRoom: secrets', () => {
  it('sends and logs no entropy, state, record, hash, token or engine id during a game', async () => {
    const logs = (['log', 'info', 'warn', 'error', 'debug'] as const).map((k) =>
      vi.spyOn(console, k),
    );
    const t = await startGame();
    // Ids and hashes of every position on the way: some moves give a card a new id.
    const ids = new Set<string>();
    const hashes = new Set<string>();
    const collect = async () => {
      const now = await runInDurableObject(t.stub, (room) => {
        const { state, record } = (
          room as unknown as {
            session: { state: { cards: object }; record: SessionRecord };
          }
        ).session;
        return { ids: Object.keys(state.cards), hash: record.final!.hash };
      });
      now.ids.forEach((id) => ids.add(id));
      hashes.add(now.hash);
    };
    await collect();
    expect(ids.size).toBeGreaterThan(90);
    for (let i = 0; i < 60 && t.now.p1.decider; i++) {
      await step(t, random);
      await collect();
      const seat = t.now.p1.decider;
      if (!seat || i % 10) continue;
      // Refusals too: each kind along the way.
      const at = t.now[seat].actionCount;
      const none: GameClientMsg = actOf({ type: 'playCard', card: 'h0', player: seat }, at);
      t[seat].send(none);
      await t[seat].refused('illegal');
      t[other(seat)].send(none);
      await t[other(seat)].refused('not-your-decision');
    }
    const setup = (await stored<GameSetup>(t, 'setup'))!;
    for (const s of (await fromStorage(t)).exportRecord().snapshots) hashes.add(s.hash);
    // `over`, should the game have ended, is the one message that holds the record.
    const during = [...t.p1.raw, ...t.p2.raw].filter((m) => !m.startsWith('{"t":"over"'));
    const text = [...during, JSON.stringify(logs.map((l) => l.mock.calls))].join();
    for (const secret of [setup.entropy!, TOKENS.p1, TOKENS.p2, ...hashes, ...ids])
      expect(text.includes(secret), secret).toBe(false);
    expect(text).not.toMatch(/"(entropy|record|versions|seed)":/);
  });
});
