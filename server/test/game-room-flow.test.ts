/** What a game room does around the moves: waiting, rewind, ending, rematch, and its own end. */
import { evictDurableObject, runDurableObjectAlarm, runInDurableObject } from 'cloudflare:test';
import { env } from 'cloudflare:workers';
import {
  ENGINE_VERSION,
  SEALED_DECK_SIZE,
  SEALED_LEADER,
  verifyReplay,
  type Action,
  type GameSetup,
} from '@optcg/engine';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GameSession, type Move, type SessionRecord } from '../../app/src/session/index.ts';
import { ready } from '../src/cards.ts';
import type { GameClientMsg } from '../src/protocol.ts';
import { CALL_MS, IDLE_MS, KEPT_MS, REMATCH_HOLD_MS, WAIT_BEFORE_END_MS } from '../src/timing.ts';
import {
  actOf,
  Client,
  clientsPing,
  endRooms,
  everything,
  FakeGroup,
  metaDeck,
  newRoom,
  other,
  pass,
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

let group: FakeGroup;
beforeEach(() => {
  group = FakeGroup.install();
  clientsPing();
});
afterEach(endRooms);

type Seat = 'p1' | 'p2';
const NAME = { p1: 'Ana', p2: 'Ben' };
const alarmOf = (room: Room) => runInDurableObject(room.stub, (_r, s) => s.storage.getAlarm());

/** The decider and the player waiting for them. */
const roles = (t: Table): { a: Seat; b: Seat } => {
  const a = t.now.p1.decider!;
  return { a, b: other(a) };
};

/** Reads both seats' next state into `t.now`. */
async function states(t: Table): Promise<void> {
  t.now = { p1: await t.p1.state(), p2: await t.p2.state() };
}

/** Ends the game by a concession; both seats have read `over`. */
async function concede(t: Table, seat: Seat = 'p1'): Promise<void> {
  t[seat].send(actOf({ type: 'concede', player: seat }, t.now.p1.actionCount));
  await states(t);
  t.over = { p1: await t.p1.get('over'), p2: await t.p2.get('over') };
}

/** Both seats asleep: their sockets are gone, and so is the room's memory. */
const sleep = (t: Room) => evictDurableObject(t.stub, { webSockets: 'close' });

/** Until the room has deleted all it kept. Its alarm is run by hand: `pass` may have put it far off. */
const gone = (room: Room) =>
  vi.waitFor(async () => {
    await runDurableObjectAlarm(room.stub);
    expect(await everything(room)).toEqual({});
  });

/** `asker` asks for a rewind, and both seats hear that the request is open. */
async function askRewind(t: Table, asker: Seat): Promise<void> {
  t[asker].send({ t: 'rewind-ask' });
  for (const p of ['p1', 'p2'] as const)
    expect(await t[p].get('rewind-asked')).toEqual({ t: 'rewind-asked', by: NAME[asker] });
}

/** The last move of `seat`'s own. */
const own = (t: Table, seat: Seat): Move | undefined =>
  t.now[seat].log.moves.findLast((m) => m.player === seat && !m.auto);

async function playUntil(t: Table, done: () => boolean): Promise<void> {
  for (let i = 0; i < 400 && !done(); i++) {
    if (!t.now.p1.decider) throw new Error('the game ended first');
    await step(t, random);
  }
  expect(done()).toBe(true);
}

/** A started game in which both seats have made a move. */
async function midGame(): Promise<Table> {
  const t = await startGame();
  await playUntil(t, () => !!own(t, 'p1') && !!own(t, 'p2'));
  return t;
}

describe('waiting', () => {
  it('says so when the decider leaves, and when they come back', async () => {
    const t = await startGame();
    const { a, b } = roles(t);
    const since = (await stored<{ since: number }>(t, 'clock'))!.since;
    t[a].close();
    const left = await t[b].get('waiting');
    expect(left).toEqual({
      t: 'waiting',
      for: NAME[a],
      connected: false,
      since,
      now: expect.any(Number) as number,
    });
    t[a] = await Client.join(t.id, a);
    expect(await t[b].get('waiting')).toMatchObject({ connected: true, since });
    // The decider is not told they are waited for.
    await t[a].state();
    await t[a].quiet();
    expect(t[a].raw.join()).not.toContain('"waiting"');
  });

  it('a second device keeps the decider connected', async () => {
    const t = await startGame();
    const { a, b } = roles(t);
    const ipad = await Client.join(t.id, a);
    await ipad.state();
    t[a].close();
    await ipad.quiet();
    await t[b].quiet();
    expect(t[b].raw.join()).not.toContain('"waiting"');
    ipad.close();
    await t[b].get('waiting');
  });

  it('nothing is said when the player who is not deciding leaves; they are told on return', async () => {
    const t = await startGame();
    const { a, b } = roles(t);
    t[b].close();
    await t[a].quiet();
    pass(IDLE_MS);
    await runDurableObjectAlarm(t.stub);
    await t[a].quiet();
    const back = await Client.join(t.id, b);
    await back.get('state');
    expect(await back.get('waiting')).toMatchObject({ for: NAME[a], connected: true });
    expect(t[a].raw.join()).not.toContain('"waiting"');
  });

  it('says so once when the decider has not acted for 10 seconds, also after a sleep', async () => {
    const t = await startGame();
    const { b } = roles(t);
    const { since } = (await stored<{ since: number }>(t, 'clock'))!;
    expect(await alarmOf(t)).toBe(since + IDLE_MS);
    // Early: nothing but the alarm set again.
    await runDurableObjectAlarm(t.stub);
    await t[b].quiet();
    expect(await alarmOf(t)).toBe(since + IDLE_MS);
    await evictDurableObject(t.stub);
    pass(IDLE_MS);
    expect(await runDurableObjectAlarm(t.stub)).toBe(true);
    expect(await t[b].get('waiting')).toMatchObject({ connected: true, since });
    await evictDurableObject(t.stub);
    await runDurableObjectAlarm(t.stub);
    await t[b].quiet();
    expect(t[b].raw.filter((m) => m.includes('"waiting"'))).toHaveLength(1);
    // The next decision has its own ten seconds.
    await step(t);
    const next = (await stored<{ since: number; told?: boolean }>(t, 'clock'))!;
    expect(next.since).toBeGreaterThanOrEqual(since + IDLE_MS);
    expect(next.told).toBeUndefined();
    expect(await alarmOf(t)).toBe(next.since + IDLE_MS);
  });

  it('a deploy that dropped both sockets is noticed when the waiting player is back', async () => {
    const t = await startGame();
    const { a, b } = roles(t);
    await sleep(t);
    const back = await Client.join(t.id, b);
    await back.get('state');
    expect(await back.get('waiting')).toMatchObject({ connected: false });
    await (await Client.join(t.id, a)).state();
    expect(await back.get('waiting')).toMatchObject({ connected: true });
    await back.quiet();
  });

  it('says only whose decision it is, whether they are connected, and the time', async () => {
    const t = await startGame();
    const { a, b } = roles(t);
    t[a].close();
    expect(Object.keys(await t[b].get('waiting')).sort()).toEqual(
      ['connected', 'for', 'now', 'since', 't'].sort(),
    );
  });
});

describe('ending a game', () => {
  it('is refused before 3 minutes and to the player deciding, and then ends it unfinished', async () => {
    const t = await midGame();
    const { a, b } = roles(t);
    t[b].send({ t: 'end' });
    await t[b].refused('not-yet');
    pass(WAIT_BEFORE_END_MS - 60_000);
    t[b].send({ t: 'end' });
    await t[b].refused('not-yet');
    pass(60_000);
    t[a].send({ t: 'end' });
    await t[a].refused('not-yet');
    // By the server's clock alone, whatever it kept in memory.
    await evictDurableObject(t.stub);
    t[b].send({ t: 'end' });
    for (const p of ['p1', 'p2'] as const) {
      const over = await t[p].get('over');
      expect(over).toMatchObject({ reason: 'ended', result: { draw: 'bothLost' } });
      expect(over.record.final).toMatchObject({ result: null });
      expect(over.record.actions).toHaveLength(t.now.p1.actionCount);
      expect(verifyReplay(over.record, await ready)).toMatchObject({ ok: true });
    }
  });

  it('counts from the last move', async () => {
    const t = await startGame();
    pass(WAIT_BEFORE_END_MS);
    await step(t);
    const { b } = roles(t);
    t[b].send({ t: 'end' });
    await t[b].refused('not-yet');
  });

  /** `b` is refused now and until 3 minutes after `since`, which is what they are told; then not. */
  async function endsAfter(t: Table, b: Seat, since: number): Promise<void> {
    t[b].send({ t: 'end' });
    await t[b].refused('not-yet');
    // A second before, and then the moment itself.
    pass(since + WAIT_BEFORE_END_MS - 1000 - Date.now());
    t[b].send({ t: 'end' });
    await t[b].refused('not-yet');
    pass(since + WAIT_BEFORE_END_MS - Date.now());
    t[b].send({ t: 'end' });
    expect(await t[b].get('over')).toMatchObject({ reason: 'ended' });
  }

  it('both leave: the first back is told at once, and has 3 minutes of their own to wait', async () => {
    const t = await startGame();
    const { a, b } = roles(t);
    const began = (await stored<{ since: number }>(t, 'clock'))!.since;
    await sleep(t);
    pass(2 * WAIT_BEFORE_END_MS);
    const back = Date.now();
    t[b] = await Client.join(t.id, b);
    const told = await t[b].get('state').then(() => t[b].get('waiting'));
    expect(told).toMatchObject({ for: NAME[a], connected: false });
    expect(told.since).toBeGreaterThanOrEqual(back);
    expect(told.since).toBeGreaterThan(began);
    expect(told.now - told.since).toBeLessThan(5000);
    await endsAfter(t, b, told.since);
  });

  it('the waiting player drops and returns while the decider stays: their wait starts again', async () => {
    const t = await startGame();
    const { a, b } = roles(t);
    pass(WAIT_BEFORE_END_MS - 60_000);
    await runDurableObjectAlarm(t.stub);
    const before = await t[b].get('waiting');
    t[b].close();
    await vi.waitFor(async () =>
      expect(
        await runInDurableObject(
          t.stub,
          (_r, s) => s.getWebSockets().filter((ws) => ws.readyState === WebSocket.OPEN).length,
        ),
      ).toBe(1),
    );
    pass(60_000);
    const back = Date.now();
    t[b] = await Client.join(t.id, b);
    await t[b].get('state');
    // The decider was idle from the start of the decision, so this comes at once.
    const told = await t[b].get('waiting');
    expect(told).toMatchObject({ for: NAME[a], connected: true });
    expect(told.since).toBeGreaterThanOrEqual(back);
    expect(told.since).toBeGreaterThan(before.since);
    await endsAfter(t, b, told.since);
  });

  it('a second tab, an eviction and a repeated hello do not start the wait again', async () => {
    const t = await startGame();
    const { b } = roles(t);
    const { since } = (await stored<{ since: number }>(t, 'clock'))!;
    pass(60_000);
    await runDurableObjectAlarm(t.stub);
    expect(await t[b].get('waiting')).toMatchObject({ since });
    // One tab opens beside the first, which then closes; the room wakes with the second attached.
    const tab = await Client.join(t.id, b);
    await tab.get('state');
    expect(await tab.get('waiting')).toMatchObject({ since });
    t[b].close();
    await tab.quiet();
    await evictDurableObject(t.stub);
    pass(60_000);
    tab.send({ t: 'hello', token: TOKENS[b], stamp: stamp() });
    await tab.get('state');
    expect(await tab.get('waiting')).toMatchObject({ since });
    t[b] = tab;
    await endsAfter(t, b, since);
  });

  it('a wait that began on return is over with the decision', async () => {
    const t = await startGame();
    const { a, b } = roles(t);
    t[b].close();
    await t[a].quiet();
    pass(60_000);
    t[b] = await Client.join(t.id, b);
    await t[b].get('state');
    const { since: returned } = await t[b].get('waiting');
    pass(60_000);
    for (let i = 0; i < 40 && t.now.p1.decider !== b; i++) await step(t);
    expect(t.now.p1.decider).toBe(b);
    // The other seat waits now, from the start of this decision.
    const { since } = (await stored<{ since: number }>(t, 'clock'))!;
    expect(since).toBeGreaterThanOrEqual(returned + 60_000);
    pass(IDLE_MS);
    await runDurableObjectAlarm(t.stub);
    expect(await t[a].get('waiting')).toMatchObject({ for: NAME[b], since });
    await endsAfter(t, a, since);
  });

  it.each(['end first', 'move first'])(
    'an end that crosses another way to end gives one outcome: %s',
    async (order) => {
      const t = await midGame();
      const { a, b } = roles(t);
      pass(WAIT_BEFORE_END_MS);
      const end = () => t[b].send({ t: 'end' });
      const quit = () =>
        t[a].send(actOf({ type: 'concede', player: a }, t.now[a].actionCount, 'quit'));
      if (order === 'end first') {
        end();
        // Sent before `over` could arrive; another socket, so wait only until the room has it.
        await t[b].get('over');
        quit();
        expect(await t[a].get('over')).toMatchObject({ reason: 'ended' });
        await t[a].refused('over');
      } else {
        quit();
        await t[b].state();
        await t[b].get('over');
        end();
        expect(await t[b].get('over')).toMatchObject({ reason: 'rules', result: { winner: b } });
        await t[a].state();
        expect(await t[a].get('over')).toMatchObject({ reason: 'rules' });
      }
      await t[a].quiet();
      await t[b].quiet();
      const kinds = [...t.p1.raw, ...t.p2.raw]
        .filter((m) => m.startsWith('{"t":"over"'))
        .map((m) => (JSON.parse(m) as { reason: string }).reason);
      expect(new Set(kinds).size).toBe(1);
    },
  );

  it('sends both seats a record that replays to the final state, and repeats it to who returns', async () => {
    const t = await startGame();
    await playOn(t, 2000);
    const { p1, p2 } = t.over!;
    expect(p1).toEqual(p2);
    expect(p1).toMatchObject({ reason: 'rules', result: t.now.p1.view.result });
    expect(p1.record.start).toEqual({ setup: await stored(t, 'setup') });
    expect(verifyReplay(p1.record, await ready)).toMatchObject({ ok: true, finalChecked: true });
    const again = GameSession.fromRecord(await ready, p1.record);
    for (const p of ['p1', 'p2'] as const) expect(again.view(p)).toEqual(t.now[p].view);
    // The stored parts make the record the session itself would export.
    expect(again.exportRecord()).toEqual(p1.record);

    await sleep(t);
    const back = await Client.join(t.id, 'p2');
    expect(await back.state()).toEqual(t.now.p2);
    expect(await back.get('over')).toEqual(p2);
  });

  it('a resend of the move that ended the game is answered with its end', async () => {
    const t = await startGame();
    const quit = actOf({ type: 'concede', player: 'p2' }, t.now.p2.actionCount);
    t.p2.send(quit);
    await states(t);
    const over = await t.p2.get('over');
    t.p2.send(quit);
    expect(await t.p2.state()).toEqual(t.now.p2);
    expect(await t.p2.get('over')).toEqual(over);
  });

  it('keeps the same record when a later build cannot play the game', async () => {
    const t = await midGame();
    await concede(t);
    await sleep(t);
    const versions = (await stored<SessionRecord['versions']>(t, 'versions'))!;
    await runInDurableObject(t.stub, (_r, s) =>
      s.storage.put('versions', { ...versions, engine: '0.0.1' }),
    );
    const back = await Client.join(t.id, 'p1');
    const over = await back.get('over');
    expect(over).toEqual({
      ...t.over!.p1,
      record: { ...t.over!.p1.record, versions: { ...versions, engine: '0.0.1' } },
    });
  });
});

describe('a game an update ended', () => {
  it('ends as updated for both seats, with the record as it was stored', async () => {
    const t = await midGame();
    const { b } = roles(t);
    await sleep(t);
    const old = { ...(await stored<SessionRecord['versions']>(t, 'versions'))!, engine: '0.0.1' };
    await runInDurableObject(t.stub, (_r, s) => s.storage.put('versions', old));
    const kept = await everything(t);
    const replayed = vi.spyOn(GameSession, 'fromRecord');
    const back = await Client.join(t.id, b);
    const over = await back.get('over');
    expect(over).toEqual({
      t: 'over',
      result: { draw: 'bothLost' },
      reason: 'updated',
      record: {
        versions: old,
        start: { setup: kept.setup },
        actions: kept.actions,
        snapshots: [],
        seats: { p1: 'human', p2: 'human' },
        rewinds: [],
        auto: kept.auto,
      },
    });
    expect(old.engine).not.toBe(ENGINE_VERSION);
    expect(replayed).not.toHaveBeenCalled();
    await back.quiet();
    const second = await Client.join(t.id, other(b));
    expect(await second.get('over')).toEqual(over);
    // For good: also if a build that can play it comes back.
    await sleep(t);
    await runInDurableObject(t.stub, (_r, s) =>
      s.storage.put('versions', { ...old, engine: ENGINE_VERSION }),
    );
    const third = await Client.join(t.id, b);
    expect(await third.get('over')).toMatchObject({ reason: 'updated' });
    third.send(actOf(t.now[b].view.actions[0] ?? { type: 'endTurn', player: b }, 0));
    await third.refused('over');
    await vi.waitFor(() => expect(group.done).toEqual([{ game: t.id, how: 'over' }]));
  });
});

describe('rewind', () => {
  it('goes back to the asker’s own last decision when the other accepts', async () => {
    const t = await midGame();
    await playUntil(t, () => own(t, 'p1')!.start < own(t, 'p2')!.start);
    const move = own(t, 'p1')!;
    const before = (await stored<Action[]>(t, 'actions'))!;
    await askRewind(t, 'p1');
    await t.p1.quiet();
    pass(5000);
    t.p2.send({ t: 'rewind-answer', accept: true });
    for (const p of ['p1', 'p2'] as const)
      expect(await t[p].get('rewind-answered')).toEqual({ t: 'rewind-answered', accept: true });
    await states(t);
    expect(t.now.p1).toMatchObject({ actionCount: move.start, decider: 'p1', rewound: true });
    const intents = (await stored<Record<Seat, { at: number }[]>>(t, 'intents'))!;
    for (const x of [...intents.p1, ...intents.p2]) expect(x.at).toBeLessThan(move.start);
    // A new decision, with its own time.
    expect(await stored<object>(t, 'clock')).toMatchObject({ decider: 'p1' });

    // Marked, also through a sleep, and played on from there.
    await evictDurableObject(t.stub);
    await step(t, random);
    const [mark] = (await stored<SessionRecord['rewinds']>(t, 'rewinds'))!;
    expect(mark).toEqual({
      from: before.length,
      to: move.start,
      undone: before.slice(move.start),
    });
    if (t.now.p1.decider) await concede(t);
    expect(t.over!.p1.record.rewinds).toEqual([mark]);
    expect(verifyReplay(t.over!.p1.record, await ready)).toMatchObject({ ok: true });
  });

  it('an undone move sent again late is stale; made again, under a new id, it applies', async () => {
    const t = await startGame();
    type Act = Extract<GameClientMsg, { t: 'act' }>;
    const first = await step(t);
    const { seat } = first;
    let mine = first.msg as Act;
    // On to the other seat's first move, which the rewind undoes too.
    while (t.now.p1.decider === seat) mine = (await step(t)).msg as Act;
    const theirs = (await step(t)).msg as Act;
    await askRewind(t, seat);
    t[other(seat)].send({ t: 'rewind-answer', accept: true });
    await t.p1.get('rewind-answered');
    await t.p2.get('rewind-answered');
    await states(t);
    expect(t.now[seat]).toMatchObject({ actionCount: mine.at, decider: seat });

    await evictDurableObject(t.stub);
    const late = async (p: Seat, msg: Act) => {
      t[p].send(msg);
      await t[p].refused('stale');
      expect(await t[p].state()).toEqual(t.now[p]);
      await t[other(p)].quiet();
    };
    await late(seat, mine);
    // The same choice again leads to the same place, where the other's old move would fit.
    t[seat].send(actOf(mine.action, mine.at));
    await states(t);
    expect(t.now[seat]).toMatchObject({ actionCount: theirs.at, decider: other(seat) });
    await late(other(seat), theirs);
    t[other(seat)].send(actOf(theirs.action, theirs.at));
    await states(t);
    expect(t.now[seat].actionCount).toBeGreaterThan(theirs.at);
  });

  it('remembers the last 50 undone acts of each seat', async () => {
    const t = await midGame();
    const old = Array.from({ length: 50 }, (_, i) => `old${i}`);
    await runInDurableObject(t.stub, (_r, s) => s.storage.put('undone', { p1: old, p2: [] }));
    const id = own(t, 'p1')!.intentId;
    await askRewind(t, 'p1');
    t.p2.send({ t: 'rewind-answer', accept: true });
    await t.p1.get('rewind-answered');
    const undone = (await stored<Record<Seat, string[]>>(t, 'undone'))!;
    expect(undone.p1).toHaveLength(50);
    expect(undone.p1.at(-1)).toBe(id);
    expect(undone.p1).not.toContain('old0');
  });

  it('declined: nothing changes, and it can be asked again', async () => {
    const t = await midGame();
    await askRewind(t, 'p2');
    t.p1.send({ t: 'rewind-answer', accept: false });
    for (const p of ['p1', 'p2'] as const)
      expect(await t[p].get('rewind-answered')).toMatchObject({ accept: false });
    await t.p1.quiet();
    expect(await stored(t, 'actions')).toHaveLength(t.now.p1.actionCount);
    expect(await stored(t, 'rewinds')).toEqual([]);
    await askRewind(t, 'p2');
  });

  it.each(['p1', 'p2'] as const)(
    'a move by either seat cancels one that %s asked',
    async (asker) => {
      const t = await midGame();
      await askRewind(t, asker);
      const seat = t.now.p1.decider!;
      // A refused move is not a move.
      t[seat].send(actOf({ type: 'playCard', card: 'h0', player: seat }, t.now[seat].actionCount));
      await t[seat].refused('illegal');
      expect(await stored(t, 'ask')).toBe(asker);
      t[seat].send(actOf(random(t.now[seat].view.actions), t.now[seat].actionCount));
      for (const p of ['p1', 'p2'] as const)
        expect(await t[p].get('rewind-answered')).toMatchObject({ accept: false });
      await states(t);
      expect(await stored(t, 'ask')).toBeUndefined();
      if (!t.now.p1.decider) return;
      // The answer that crossed with the move comes too late.
      t[other(asker)].send({ t: 'rewind-answer', accept: true });
      await t[other(asker)].refused('stale');
      expect(await t[other(asker)].state()).toEqual(t.now[other(asker)]);
      await t[asker].quiet();
    },
  );

  it.each([true, false])(
    'one that crosses a move of the other seat is open after it: its asker hears so (allowed: %s)',
    async (accept) => {
      for (const asker of ['p1', 'p2'] as const) {
        const t = await midGame();
        const mover = other(asker);
        await playUntil(t, () => t.now.p1.decider === mover && !!own(t, asker));
        t[mover].send(actOf(random(t.now[mover].view.actions), t.now[mover].actionCount));
        // Sent before the move is read. (The mover's answer says that the room has the move.)
        const moved = { [mover]: await t[mover].state() } as Record<Seat, Table['now'][Seat]>;
        t[asker].send({ t: 'rewind-ask' });
        moved[asker] = await t[asker].state();
        if (!moved[asker].decider) continue;
        t.now = moved;
        const { start } = own(t, asker)!;
        for (const p of ['p1', 'p2'] as const)
          expect(await t[p].get('rewind-asked')).toEqual({ t: 'rewind-asked', by: NAME[asker] });
        t[mover].send({ t: 'rewind-answer', accept });
        for (const p of ['p1', 'p2'] as const)
          expect(await t[p].get('rewind-answered')).toEqual({ t: 'rewind-answered', accept });
        if (!accept) continue;
        await states(t);
        expect(t.now[asker]).toMatchObject({ actionCount: start, decider: asker });
      }
    },
  );

  it('is refused with nothing to go back to, also when the seat only had automatic answers', async () => {
    const t = await startGame();
    const { a, b } = roles(t);
    for (const p of [a, b]) {
      t[p].send({ t: 'rewind-ask' });
      await t[p].refused('no-rewind');
    }
    await step(t);
    t[b].send({ t: 'rewind-ask' });
    await t[b].refused('no-rewind');
    await t[a].quiet();
    // As if the one move of `a` had been an automatic answer.
    await runInDurableObject(t.stub, (_r, s) => s.storage.put('auto', [0]));
    await evictDurableObject(t.stub);
    t[a].send({ t: 'rewind-ask' });
    await t[a].refused('no-rewind');
    expect(await stored(t, 'ask')).toBeUndefined();
  });

  it('one at a time: whoever asks while one is pending is shown that one', async () => {
    const t = await midGame();
    await askRewind(t, 'p1');
    for (const p of ['p1', 'p2'] as const) {
      t[p].send({ t: 'rewind-ask' });
      expect(await t[p].get('rewind-asked')).toMatchObject({ by: 'Ana' });
    }
    await t.p1.quiet();
    await t.p2.quiet();
    expect(await stored(t, 'ask')).toBe('p1');
  });

  it('only the other seat can answer, and only while one is pending', async () => {
    const t = await midGame();
    const actions = await stored(t, 'actions');
    t.p2.send({ t: 'rewind-answer', accept: true });
    await t.p2.refused('stale');
    expect(await t.p2.state()).toEqual(t.now.p2);
    await askRewind(t, 'p1');
    t.p1.send({ t: 'rewind-answer', accept: true });
    await t.p1.refused('not-your-decision');
    expect(await stored(t, 'actions')).toEqual(actions);
    expect(await stored(t, 'ask')).toBe('p1');
  });

  it('survives the asker leaving and the room sleeping', async () => {
    const t = await midGame();
    const move = own(t, 'p1')!;
    await askRewind(t, 'p1');
    await sleep(t);
    // Whoever comes back is told, asker or not.
    const p2 = await Client.join(t.id, 'p2');
    await p2.state();
    expect(await p2.get('rewind-asked')).toMatchObject({ by: 'Ana' });
    p2.send({ t: 'rewind-answer', accept: true });
    await p2.get('rewind-answered');
    expect((await p2.state()).actionCount).toBe(move.start);
    const p1 = await Client.join(t.id, 'p1');
    expect((await p1.state()).actionCount).toBe(move.start);
    // It was answered: nothing is pending for them.
    await p1.quiet();
  });

  it('steps over an automatic answer between the two decisions', async () => {
    let tries = 0;
    for (;;) {
      const t = await startGame();
      // The asker's last own move, then an automatic answer of theirs after it.
      const found = () =>
        (['p1', 'p2'] as const).find((p) => {
          const { moves } = t.now[p].log;
          const auto = moves.findLastIndex((m) => m.auto && m.player === p);
          const mine = moves.findLastIndex((m) => !m.auto && m.player === p);
          return mine >= 0 && auto > mine;
        });
      for (let i = 0; i < 300 && t.now.p1.decider && !found(); i++) await step(t, random);
      const seat = found();
      if (!seat || !t.now.p1.decider) {
        expect(++tries).toBeLessThan(10);
        continue;
      }
      const move = own(t, seat)!;
      await askRewind(t, seat);
      t[other(seat)].send({ t: 'rewind-answer', accept: true });
      await t.p1.get('rewind-answered');
      await t.p2.get('rewind-answered');
      await states(t);
      expect(t.now[seat]).toMatchObject({ actionCount: move.start, decider: seat });
      const auto = (await stored<number[]>(t, 'auto'))!;
      expect(auto.every((i) => i < move.start)).toBe(true);
      return;
    }
  });

  it('is refused once the game is over, and before it starts', async () => {
    const room = await newRoom();
    const early = await Client.join(room.id, 'p1');
    early.send({ t: 'rewind-ask' });
    await early.refused('not-yet');
    const t = await midGame();
    await askRewind(t, 'p1');
    t.p2.send(actOf({ type: 'concede', player: 'p2' }, t.now.p2.actionCount));
    for (const p of ['p1', 'p2'] as const) {
      expect(await t[p].get('rewind-answered')).toMatchObject({ accept: false });
      await t[p].get('state');
      await t[p].get('over');
      t[p].send({ t: 'rewind-answer', accept: true });
      await t[p].refused('over');
      t[p].send({ t: 'rewind-ask' });
      await t[p].refused('over');
    }
  });
});

describe('cancelling before the start', () => {
  it.each(['p1', 'p2'] as const)('%s can, at any time, and both are told', async (seat) => {
    const room = await newRoom();
    const c = { p1: await Client.join(room.id, 'p1'), p2: await Client.join(room.id, 'p2') };
    c.p1.send({ t: 'deck', deck: metaDeck(0) });
    await c.p1.quiet();
    c[seat].send({ t: 'end' });
    for (const p of ['p1', 'p2'] as const)
      expect(await c[p].get('cancelled')).toEqual({ t: 'cancelled' });
    await gone(room);
    expect(await alarmOf(room)).toBeNull();
    expect(group.done).toEqual([{ game: room.id, how: 'cancelled' }]);
    // Anyone still there, or back later, gets a plain refusal.
    c.p2.send({ t: 'deck', deck: metaDeck(1) });
    await c.p2.refused('over');
    await (await Client.join(room.id, 'p1')).refused('over');
    expect(await everything(room)).toEqual({});
  });

  it('one that is meant for before the start never ends a game that has begun', async () => {
    const t = await midGame();
    const { b } = roles(t);
    // Long enough for a plain `end` to be allowed.
    pass(WAIT_BEFORE_END_MS + 1000);
    t[b].send({ t: 'end', unstarted: true });
    await t[b].quiet();
    expect(await stored(t, 'over')).toBeUndefined();
    t[b].send({ t: 'end' });
    expect(await t[b].get('over')).toMatchObject({ reason: 'ended' });
  });

  it('and before the start it is a plain one', async () => {
    const room = await newRoom();
    const c = await Client.join(room.id, 'p1');
    c.send({ t: 'end', unstarted: true });
    expect(await c.get('cancelled')).toEqual({ t: 'cancelled' });
    await gone(room);
  });

  it('a stranger cannot', async () => {
    const room = await newRoom();
    const c = await Client.open(room.id);
    c.send({ t: 'end' });
    await c.refused('not-a-player');
    expect(await stored(room, 'seats')).toBeDefined();
  });

  it('keeps nothing but the notice while the group is away, and says it until it is heard', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    group.failing = 1;
    const room = await newRoom();
    const c = await Client.join(room.id, 'p1');
    c.send({ t: 'end' });
    await c.get('cancelled');
    await vi.waitFor(async () => expect(await stored(room, 'retry')).toMatchObject({ tries: 1 }));
    expect(Object.keys(await everything(room)).sort()).toEqual(['group', 'notice', 'retry']);
    await vi.waitFor(async () => expect(await alarmOf(room)).toBeGreaterThan(Date.now() + 5000));
    await evictDurableObject(room.stub);
    pass(60_000);
    await runDurableObjectAlarm(room.stub);
    expect(group.done).toHaveLength(2);
    await gone(room);
  });

  it('gives up on a group that never answers after 7 days', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    group.failing = Infinity;
    const room = await newRoom();
    const c = await Client.join(room.id, 'p1');
    c.send({ t: 'end' });
    await c.get('cancelled');
    await vi.waitFor(async () => expect(await stored(room, 'retry')).toMatchObject({ tries: 1 }));
    pass(KEPT_MS);
    await runDurableObjectAlarm(room.stub);
    await gone(room);
  });
});

describe('rematch', () => {
  const finished = async () => {
    const t = await midGame();
    await concede(t);
    return t;
  };
  const ask: GameClientMsg = { t: 'rematch' };

  it('both asking in the same breath makes one game, ready to play, with the same id for both', async () => {
    const t = await finished();
    t.p1.send(ask);
    t.p2.send(ask);
    t.p1.send(ask);
    const { game } = await t.p1.get('rematch-ready');
    expect(await t.p2.get('rematch-ready')).toEqual({ t: 'rematch-ready', game });
    await t.p1.quiet();
    await t.p2.quiet();
    expect(new Set(group.asked.map((x) => x.game))).toEqual(new Set([game]));
    expect(game).not.toBe(t.id);
    // Asked again, it is the same one.
    t.p2.send(ask);
    expect(await t.p2.get('rematch-ready')).toMatchObject({ game });

    const p1 = await Client.join(game, 'p1');
    expect(await p1.state()).toMatchObject({ names: NAME });
    await (await Client.join(game, 'p2')).state();
    const next: Room = { id: game, stub: env.GAME.get(env.GAME.idFromString(game)) };
    const [a, b] = [
      (await stored<GameSetup>(t, 'setup'))!,
      (await stored<GameSetup>(next, 'setup'))!,
    ];
    expect(b.decks).toEqual(a.decks);
    expect(b.entropy).toMatch(/^[0-9a-f]{32}$/);
    expect(b.entropy).not.toBe(a.entropy);
    expect(b.seed).not.toBe(a.seed);
    for (const key of ['format', 'group', 'seats'])
      expect(await stored(next, key)).toEqual(await stored(t, key));
  });

  it('one player asking makes nothing, also twice', async () => {
    const t = await finished();
    t.p1.send(ask);
    t.p1.send(ask);
    await t.p1.quiet();
    await t.p2.quiet();
    expect(group.asked).toEqual([]);
    expect(await stored<object>(t, 'rematch')).toMatchObject({ asked: { p1: true } });
  });

  it('is refused before the game is over', async () => {
    const t = await startGame();
    t.p1.send(ask);
    await t.p1.refused('not-yet');
  });

  it('a group call that fails is made again with the same id', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const t = await finished();
    await vi.waitFor(async () => expect(await stored(t, 'notice')).toBeUndefined());
    group.failing = 1;
    t.p1.send(ask);
    t.p2.send(ask);
    await vi.waitFor(async () => {
      expect(group.asked).toHaveLength(1);
      expect(await stored(t, 'retry')).toMatchObject({ tries: 1 });
    });
    await evictDurableObject(t.stub);
    pass(60_000);
    await runDurableObjectAlarm(t.stub);
    const { game } = await t.p1.get('rematch-ready');
    expect(await t.p2.get('rematch-ready')).toMatchObject({ game });
    expect(group.asked.map((x) => x.game)).toEqual([game, game]);
    expect(await stored(t, 'retry')).toBeUndefined();
  });

  it('a slow group holds up nobody, and an answer that comes late still makes one game', async () => {
    let release = () => {};
    group.held = new Promise((resolve) => (release = resolve));
    const t = await midGame();
    // The group is told of the end, and hangs; both still hear the end at once.
    await concede(t);
    await vi.waitFor(() => expect(group.done).toHaveLength(1));
    t.p1.send(ask);
    t.p2.send(ask);
    t.p2.send({ t: 'saved' });
    await t.p1.quiet();
    await t.p2.quiet();
    t.p2.close();
    release();
    group.held = undefined;
    const { game } = await t.p1.get('rematch-ready');
    expect(group.asked.map((x) => x.game)).toEqual([game]);
    // The one who dropped learns of it on return.
    const back = await Client.join(t.id, 'p2');
    await back.state();
    await back.get('over');
    expect(await back.get('rematch-ready')).toMatchObject({ game });
  });

  it('a call that never comes back is given up after 10 seconds, and made again', async () => {
    const t = await finished();
    await vi.waitFor(async () => expect(await stored(t, 'notice')).toBeUndefined());
    const wait = globalThis.setTimeout;
    const hurried = vi
      .spyOn(globalThis, 'setTimeout')
      .mockImplementation(((fn: () => void, ms?: number) =>
        wait(fn, ms === CALL_MS ? 0 : ms)) as typeof setTimeout);
    group.held = new Promise(() => {});
    t.p1.send(ask);
    t.p2.send(ask);
    await vi.waitFor(async () => expect(await stored(t, 'retry')).toMatchObject({ tries: 1 }));
    group.held = undefined;
    hurried.mockRestore();
    pass(60_000);
    await vi.waitFor(async () => {
      await runDurableObjectAlarm(t.stub);
      expect(group.asked).toHaveLength(2);
    });
    const { game } = await t.p1.get('rematch-ready');
    expect(group.asked.map((x) => x.game)).toEqual([game, game]);
  });

  it('a group that says no: both are told, and may ask again', async () => {
    const t = await finished();
    group.answer = { ok: false, code: 'busy' };
    t.p1.send(ask);
    t.p2.send(ask);
    await t.p1.refused('busy');
    await t.p2.refused('busy');
    expect(await stored(t, 'rematch')).toBeUndefined();
    group.answer = { ok: true };
    t.p1.send(ask);
    t.p2.send(ask);
    const { game } = await t.p1.get('rematch-ready');
    expect(await t.p2.get('rematch-ready')).toMatchObject({ game });
  });

  it('a room made with both decks starts at once; a deck no longer legal is asked for again', async () => {
    const good = metaDeck(0);
    const seats = { p1: { deck: good }, p2: { deck: { ...good, main: good.main.slice(1) } } };
    const room = await newRoom({ decks: seats });
    const p1 = await Client.join(room.id, 'p1');
    const p2 = await Client.join(room.id, 'p2');
    await p1.quiet();
    p2.send({ t: 'deck', deck: metaDeck(1) });
    await p1.state();
    await p2.state();
  });

  it('of a sealed game: the same decks and pools, and nobody sends a deck again', async () => {
    const sealed = (n: number) => {
      const main = metaDeck(n).main.slice(0, SEALED_DECK_SIZE);
      return { deck: { leader: SEALED_LEADER, main }, pool: [...main, ...main.slice(0, 5)] };
    };
    const decks = { p1: sealed(0), p2: sealed(1) };
    const room = await newRoom({ format: 'sealed' });
    const p1 = await Client.join(room.id, 'p1');
    const p2 = await Client.join(room.id, 'p2');
    // The pool is really checked.
    p1.send({ t: 'deck', deck: decks.p1.deck, pool: decks.p1.pool.slice(10) });
    await p1.refused('bad-deck');
    p1.send({ t: 'deck', ...decks.p1 });
    p2.send({ t: 'deck', ...decks.p2 });
    const t: Table = { ...room, p1, p2, now: { p1: await p1.state(), p2: await p2.state() } };
    await concede(t);
    t.p1.send(ask);
    t.p2.send(ask);
    const { game } = await t.p1.get('rematch-ready');
    expect(group.asked[0]!.init).toMatchObject({ format: 'sealed', decks });
    const next: Room = { id: game, stub: env.GAME.get(env.GAME.idFromString(game)) };
    for (const p of ['p1', 'p2'] as const) await (await Client.join(game, p)).state();
    expect(await stored(next, 'pools')).toEqual({ p1: decks.p1.pool, p2: decks.p2.pool });
    expect(await stored(next, 'setup')).toMatchObject({
      format: 'sealed',
      decks: { p1: decks.p1.deck, p2: decks.p2.deck },
    });
  });

  it('leaving withdraws an ask: the other cannot start a game alone', async () => {
    const t = await finished();
    t.p1.send(ask);
    t.p1.send({ t: 'saved' });
    await t.p1.quiet();
    expect(await stored(t, 'rematch')).toBeUndefined();
    t.p1.close();
    pass(5 * 60_000);
    t.p2.send(ask);
    await t.p2.refused('busy');
    expect(await stored(t, 'rematch')).toBeUndefined();
    expect(group.asked).toEqual([]);
  });

  it('leaving while the other’s ask is open tells them, and clears it', async () => {
    const t = await finished();
    t.p2.send(ask);
    await t.p2.quiet();
    t.p1.send({ t: 'saved' });
    await t.p2.refused('busy');
    await t.p1.quiet();
    expect(await stored(t, 'rematch')).toBeUndefined();
    expect(await stored(t, 'saved')).toEqual({ p1: true });
    // Each time they ask they get an answer.
    t.p2.send(ask);
    await t.p2.refused('busy');
    expect(group.asked).toEqual([]);
  });

  it('a player who left can come back and ask', async () => {
    const t = await finished();
    t.p1.send({ t: 'saved' });
    await t.p1.quiet();
    t.p1.close();
    t.p2.send(ask);
    await t.p2.refused('busy');
    t.p1 = await Client.join(t.id, 'p1');
    await t.p1.state();
    await t.p1.get('over');
    t.p1.send(ask);
    await t.p1.quiet();
    expect(await stored(t, 'saved')).toEqual({});
    t.p2.send(ask);
    const { game } = await t.p1.get('rematch-ready');
    expect(await t.p2.get('rematch-ready')).toMatchObject({ game });
  });

  it('both leaving while the group is asked still make one game, and both can learn of it', async () => {
    const t = await finished();
    await vi.waitFor(async () => expect(await stored(t, 'retry')).toBeUndefined());
    let release = () => {};
    group.held = new Promise((resolve) => (release = resolve));
    t.p1.send(ask);
    t.p2.send(ask);
    await vi.waitFor(() => expect(group.asked).toHaveLength(1));
    t.p1.send({ t: 'saved' });
    t.p2.send({ t: 'saved' });
    await t.p1.quiet();
    await t.p2.quiet();
    expect(await stored(t, 'setup')).toBeDefined();
    release();
    const { game } = await t.p1.get('rematch-ready');
    expect(await t.p2.get('rematch-ready')).toMatchObject({ game });
    expect(group.asked).toHaveLength(1);
    pass(REMATCH_HOLD_MS);
    await gone(t);
  });
});

describe('deleting a room', () => {
  const both = async (t: Table) => {
    t.p1.send({ t: 'saved' });
    t.p2.send({ t: 'saved' });
  };

  it('once both seats saved, and not when one says so twice', async () => {
    const t = await midGame();
    t.p1.send({ t: 'saved' });
    await t.p1.refused('not-yet');
    await concede(t);
    await vi.waitFor(async () => expect(await stored(t, 'retry')).toBeUndefined());
    t.p1.send({ t: 'saved' });
    t.p1.send({ t: 'saved' });
    await t.p1.quiet();
    await evictDurableObject(t.stub);
    t.p1.send({ t: 'saved' });
    await t.p1.quiet();
    expect(await stored(t, 'saved')).toEqual({ p1: true });
    t.p2.send({ t: 'saved' });
    await gone(t);
    expect(await alarmOf(t)).toBeNull();
    // Its end was announced; that it is deleted is no news.
    expect(group.done).toEqual([{ game: t.id, how: 'over' }]);
    t.p1.send({ t: 'rematch' });
    await t.p1.refused('over');
    await (await Client.join(t.id, 'p2')).refused('over');
  });

  it('still tells the group of the end if that is outstanding', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    group.failing = 1;
    const t = await midGame();
    await concede(t);
    await vi.waitFor(async () => expect(await stored(t, 'retry')).toMatchObject({ tries: 1 }));
    await both(t);
    await vi.waitFor(async () => expect(await stored(t, 'setup')).toBeUndefined());
    expect(Object.keys(await everything(t)).sort()).toEqual(['group', 'notice', 'retry']);
    pass(60_000);
    await runDurableObjectAlarm(t.stub);
    expect(group.done.at(-1)).toEqual({ game: t.id, how: 'over' });
    await gone(t);
  });

  it('at once when both left, also if one had asked for a rematch', async () => {
    const t = await midGame();
    await concede(t);
    await vi.waitFor(async () => expect(await stored(t, 'retry')).toBeUndefined());
    t.p1.send({ t: 'rematch' });
    await both(t);
    await vi.waitFor(async () => expect(await everything(t)).toEqual({}));
  });

  it('when both leave while the group is still being told of the end', async () => {
    let release = () => {};
    group.held = new Promise((resolve) => (release = resolve));
    const t = await midGame();
    await concede(t);
    await vi.waitFor(() => expect(group.done).toHaveLength(1));
    await both(t);
    await vi.waitFor(async () =>
      expect(Object.keys(await everything(t)).sort()).toEqual(['group', 'notice', 'retry']),
    );
    release();
    group.held = undefined;
    await vi.waitFor(async () => expect(await everything(t)).toEqual({}));
    expect(group.done).toEqual([{ game: t.id, how: 'over' }]);
  });

  it('keeps all or only the notice: a failure half way loses neither', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const room = await newRoom();
    const c = await Client.join(room.id, 'p1');
    await c.quiet();
    const seats = await stored(room, 'seats');
    await runInDurableObject(room.stub, (_r, state) => {
      const proto = Object.getPrototypeOf(state.storage.kv) as SyncKvStorage;
      const put = proto.put;
      let failed = false;
      vi.spyOn(proto, 'put').mockImplementation(function (this: SyncKvStorage, key, value) {
        if (key === 'notice' && !failed) {
          failed = true;
          throw new Error('disk full');
        }
        put.call(this, key, value);
      });
    });
    c.send({ t: 'end' });
    await vi.waitFor(() => expect(c.closed).toBe(true));
    expect(await stored(room, 'seats')).toEqual(seats);
    const back = await Client.join(room.id, 'p1');
    back.send({ t: 'end' });
    await back.get('cancelled');
    await vi.waitFor(() => expect(group.done).toEqual([{ game: room.id, how: 'cancelled' }]));
    await gone(room);
  });

  it('waits until a rematch both asked for is made, and for a dropped player to hear of it', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const t = await midGame();
    await concede(t);
    await vi.waitFor(async () => expect(await stored(t, 'retry')).toBeUndefined());
    group.failing = 1;
    t.p1.send({ t: 'rematch' });
    t.p2.send({ t: 'rematch' });
    await both(t);
    await vi.waitFor(async () => expect(await stored(t, 'retry')).toMatchObject({ tries: 1 }));
    await t.p2.quiet();
    t.p2.close();
    pass(2 * REMATCH_HOLD_MS);
    await runDurableObjectAlarm(t.stub);
    const { game } = await t.p1.get('rematch-ready');
    const back = await Client.join(t.id, 'p2');
    await back.state();
    await back.get('over');
    expect(await back.get('rematch-ready')).toMatchObject({ game });
    pass(REMATCH_HOLD_MS);
    await runDurableObjectAlarm(t.stub);
    await gone(t);
  });

  it('7 days after the end, whoever still comes by', async () => {
    const t = await midGame();
    await concede(t);
    await vi.waitFor(async () => expect(await stored(t, 'retry')).toBeUndefined());
    const { at } = (await stored<{ at: number }>(t, 'over'))!;
    expect(await alarmOf(t)).toBe(at + KEPT_MS);
    pass(KEPT_MS - 60_000);
    await runDurableObjectAlarm(t.stub);
    expect(await stored(t, 'setup')).toBeDefined();
    t.p1.send({ t: 'saved' });
    await t.p1.quiet();
    expect(await alarmOf(t)).toBe(at + KEPT_MS);
    pass(60_000);
    await runDurableObjectAlarm(t.stub);
    await gone(t);
  });

  it.each([true, false])(
    '7 days after anyone came near an unfinished one (started: %s)',
    async (on) => {
      const t: Room = on ? await midGame() : await newRoom();
      await sleep(t);
      pass(KEPT_MS - 60_000);
      // Coming back is enough to keep it.
      const c = await Client.join(t.id, 'p1');
      await c.quiet().catch(() => {});
      c.close();
      pass(60_000);
      await runDurableObjectAlarm(t.stub);
      expect(await stored(t, 'seats')).toBeDefined();
      pass(KEPT_MS);
      await runDurableObjectAlarm(t.stub);
      await gone(t);
      expect(group.done).toEqual([{ game: t.id, how: 'deleted' }]);
      await (await Client.join(t.id, 'p1')).refused('over');
    },
  );

  it('an alarm that fails is tried again', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    const t = await startGame();
    await runInDurableObject(t.stub, (room) => {
      vi.spyOn(room as unknown as { settle(): void }, 'settle').mockImplementationOnce(() => {
        throw new Error('no: $secret');
      });
    });
    await runDurableObjectAlarm(t.stub);
    expect(log.mock.calls).toEqual([['GameRoom: an alarm failed']]);
    expect(await alarmOf(t)).toBeGreaterThan(Date.now());
    pass(KEPT_MS);
    await runDurableObjectAlarm(t.stub);
    await gone(t);
  });

  it('after an alarm that failed, an earlier time is still set', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    let release = () => {};
    group.held = new Promise((resolve) => (release = resolve));
    group.failing = 1;
    const t = await midGame();
    await concede(t);
    await vi.waitFor(() => expect(group.done).toHaveLength(1));
    // Handled while the alarm waits for the group: it sets the alarm for the next try.
    t.p1.send({ t: 'saved' });
    await t.p1.quiet();
    const retry = (await stored<{ at: number }>(t, 'retry'))!.at;
    expect(await alarmOf(t)).toBe(retry);
    await runInDurableObject(t.stub, (room) => {
      vi.spyOn(room as unknown as { settle(): void }, 'settle').mockImplementationOnce(() => {
        throw new Error('no');
      });
    });
    release();
    group.held = undefined;
    // The failure put it off by a minute; whatever happens next sets it right.
    await vi.waitFor(() => expect(t.p1.closed).toBe(true));
    await (await Client.join(t.id, 'p1')).state();
    await vi.waitFor(async () => expect(await alarmOf(t)).toBe(retry));
  });

  it('an alarm that fails brings both players back to what was saved', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const t = await midGame();
    await concede(t);
    await vi.waitFor(async () => expect(await stored(t, 'retry')).toBeUndefined());
    await runInDurableObject(t.stub, (room) => {
      const r = room as unknown as { tell(m: { t: string }): void };
      const tell = r.tell.bind(room);
      vi.spyOn(r, 'tell').mockImplementation((m) => {
        if (m.t === 'rematch-ready') throw new Error('no');
        tell(m);
      });
    });
    t.p1.send({ t: 'rematch' });
    t.p2.send({ t: 'rematch' });
    for (const p of ['p1', 'p2'] as const) {
      await vi.waitFor(() => expect(t[p].closed).toBe(true));
      const back = await Client.join(t.id, p);
      await back.state();
      await back.get('over');
      await back.get('rematch-ready');
    }
  });
});

describe('the group of a test', () => {
  it('hears nothing from the rooms of the test before', async () => {
    const t = await midGame();
    // The room's alarm, to say that its game is over, rings when this much real time has gone by.
    pass(2000);
    await concede(t);
    await endRooms();
    const next = FakeGroup.install();
    await new Promise((resolve) => setTimeout(resolve, 2500));
    expect(next.done).toEqual([]);
  });
});
