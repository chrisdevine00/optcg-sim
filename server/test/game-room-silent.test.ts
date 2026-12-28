/** A connection that is open but silent, as a sleeping iPad leaves it: its player is not there. */
import { evictDurableObject, runDurableObjectAlarm, runInDurableObject } from 'cloudflare:test';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { IDLE_MS, KEPT_MS, SILENT_MS, WAIT_BEFORE_END_MS } from '../src/timing.ts';
import {
  actOf,
  Client,
  clientsPing,
  endRooms,
  FakeGroup,
  NAMES,
  newRoom,
  other,
  pass,
  startGame,
  stored,
  type Room,
  type Table,
} from './support/room.ts';
import { until } from './support/socket.ts';

beforeEach(() => void FakeGroup.install());
afterEach(endRooms);

const HOUR = 3_600_000;
const alarmOf = (room: Room) => runInDurableObject(room.stub, (_r, s) => s.storage.getAlarm());
const roles = (t: Table) => {
  const a = t.now.p1.decider!;
  return { a, b: other(a) };
};
const open = (room: Room) =>
  runInDurableObject(
    room.stub,
    (_r, s) => s.getWebSockets().filter((ws) => ws.readyState === WebSocket.OPEN).length,
  );
/** Moves the clock to the room's next alarm, and runs it. */
async function nextAlarm(room: Room): Promise<void> {
  pass((await alarmOf(room))! - Date.now());
  await runDurableObjectAlarm(room.stub);
}

describe('a silent connection', () => {
  it('of the decider: the other player hears that they are disconnected; real pings', async () => {
    // The runtime stamps a ping with the real time, so the game starts in the past.
    pass(-SILENT_MS);
    const t = await startGame();
    const { a, b } = roles(t);
    t[b].sendRaw('ping');
    await until(() => expect(t[b].raw.at(-1)).toBe('pong'));
    t[b].raw.pop();
    pass(SILENT_MS);
    await evictDurableObject(t.stub);
    await runDurableObjectAlarm(t.stub);
    expect(await t[b].get('waiting')).toMatchObject({ for: NAMES[a], connected: false });
    await until(() => expect(t[a].closed).toBe(true));
    expect(t[b].closed).toBe(false);
    // Awake again, it connects anew.
    t[a] = await Client.join(t.id, a);
    await t[a].state();
    expect(await t[b].get('waiting')).toMatchObject({ connected: true });
  });

  it('is noticed 75 seconds after it was last heard, by an alarm of its own', async () => {
    const t = await startGame();
    const { a, b } = roles(t);
    clientsPing([a]);
    await nextAlarm(t);
    expect(await t[b].get('waiting')).toMatchObject({ connected: true });
    const { since } = (await stored<{ since: number }>(t, 'clock'))!;
    const due = (await alarmOf(t))!;
    expect(due).toBeLessThanOrEqual(since + SILENT_MS);
    expect(due).toBeGreaterThan(since + SILENT_MS - 10_000);
    await nextAlarm(t);
    expect(await t[b].get('waiting')).toMatchObject({ connected: false });
  });

  it('of the waiting player, who returns beside it: their 3 minutes start again', async () => {
    const t = await startGame();
    const { a, b } = roles(t);
    clientsPing(['p1', 'p2']);
    pass(2 * WAIT_BEFORE_END_MS);
    // No alarm came yet, and both old connections are still open.
    expect(await open(t)).toBe(2);
    const back = Date.now();
    const again = await Client.join(t.id, b);
    await again.state();
    const told = await again.get('waiting');
    expect(told).toMatchObject({ for: NAMES[a], connected: false });
    expect(told.since).toBeGreaterThanOrEqual(back);
    again.send({ t: 'end' });
    await again.refused('not-yet');
    pass(told.since + WAIT_BEFORE_END_MS - Date.now());
    again.send({ t: 'end' });
    await again.get('over');
  });

  it('that was dropped is not listened to: its player says hello first', async () => {
    const t = await startGame();
    const { b } = roles(t);
    pass(2 * WAIT_BEFORE_END_MS);
    clientsPing(['p1', 'p2']);
    // Dropped by the room, and what it still says crosses that.
    await runInDurableObject(t.stub, async (room, s) => {
      const ws = s.getWebSockets().find((x) => {
        return (x.deserializeAttachment() as { seat?: string }).seat === b;
      })!;
      await room.alarm();
      await room.webSocketMessage(ws, JSON.stringify({ t: 'end' }));
    });
    expect(await stored(t, 'over')).toBeUndefined();
  });
});

describe('a player who is there but does nothing', () => {
  it.each([
    ['a page in front', 25_000, 72],
    ['a page in the background, whose timers run once a minute', 60_000, 120],
  ])('is never dropped, for an hour, and wakes the room seldom: %s', async (_what, every, most) => {
    const t = await startGame();
    const { a, b } = roles(t);
    const start = Date.now();
    clientsPing([], () => start + Math.floor((Date.now() - start) / every) * every);
    let alarms = 0;
    for (; Date.now() < start + HOUR; alarms++) await nextAlarm(t);
    expect(alarms).toBeGreaterThan(20);
    expect(alarms).toBeLessThanOrEqual(most);
    expect([t.p1.closed, t.p2.closed]).toEqual([false, false]);
    await t[b].get('waiting');
    await t[b].quiet();
    // Told once that the decider is idle, and never that they left. The wait was not started again.
    expect(t[b].raw.filter((m) => m.includes('"waiting"'))).toHaveLength(1);
    expect(t[a].raw.join()).not.toContain('"waiting"');
    t[b].send({ t: 'end' });
    await t[b].get('over');
  });
});

describe('the room wakes for silence only while a game is on', () => {
  it('not when everyone is gone', async () => {
    const t = await startGame();
    clientsPing(['p1', 'p2']);
    // The decider is idle, and the next alarm is for the first of the two to fall silent.
    await nextAlarm(t);
    expect(await open(t)).toBe(2);
    expect(await alarmOf(t)).toBeLessThanOrEqual(Date.now() + SILENT_MS);
    // Each falls silent 75 seconds after its own last word, so this is later than both.
    pass(SILENT_MS);
    await runDurableObjectAlarm(t.stub);
    expect(await open(t)).toBe(0);
    expect(await alarmOf(t)).toBeGreaterThan(Date.now() + KEPT_MS - HOUR);
  });

  it('not before it, nor on the result screen, however long both stay', async () => {
    const waiting = await newRoom();
    await Client.join(waiting.id, 'p1');
    await until(async () => expect(await stored(waiting, 'here')).toBeDefined());
    expect(await alarmOf(waiting)).toBeGreaterThan(Date.now() + KEPT_MS - HOUR);

    const t = await startGame();
    clientsPing();
    t.p1.send(actOf({ type: 'concede', player: 'p1' }, t.now.p1.actionCount));
    await t.p1.state();
    await t.p1.get('over');
    const { at } = (await stored<{ at: number }>(t, 'over'))!;
    // Once the group has been told.
    await until(async () => expect(await stored(t, 'retry')).toBeUndefined());
    expect(await alarmOf(t)).toBe(at + KEPT_MS);
    pass(IDLE_MS + SILENT_MS);
    t.p2.send({ t: 'rematch' });
    await until(async () => expect(await stored(t, 'rematch')).toBeDefined());
    expect(await alarmOf(t)).toBe(at + KEPT_MS);
    expect(await open(t)).toBe(2);
  });
});
