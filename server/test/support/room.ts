/** Test support: a game room with two seats, and a fake client on a real WebSocket. */
import { reset, runInDurableObject } from 'cloudflare:test';
import { env } from 'cloudflare:workers';
import { ENGINE_VERSION, type Action, type DeckSpec, type PlayerId } from '@optcg/engine';
import { expect, vi } from 'vitest';
import meta from '../../../ai/test/fixtures/meta-lists.pinned.json';
import type { GameRoom } from '../../src/game-room.ts';
import { groupHash } from '../../src/group-secret.ts';
import { groups, type GameGroup, type NewGame } from '../../src/group-link.ts';
import type {
  BuildStamp,
  GameClientMsg,
  GameServerMsg,
  RefusalCode,
  SeatSnapshot,
} from '../../src/protocol.ts';
import type { RoomInit } from '../../src/room-store.ts';
import { PROTOCOL } from '../../src/protocol-number.ts';
import { pings } from '../../src/sockets.ts';
import { openSocket, TestSocket } from './socket.ts';

export const TOKENS = { p1: 'token-of-ana', p2: 'token-of-ben' } as const;
export const NAMES = { p1: 'Ana', p2: 'Ben' } as const;

/** How many tournament decks `metaDeck` has. */
export const ARCHETYPES = meta.archetypes.length;

export const metaDeck = (archetype: number): DeckSpec => {
  const list = meta.archetypes[archetype]!.lists[0]!;
  return {
    leader: list.leader,
    main: list.main.flatMap((c) => Array.from({ length: c.count }, () => c.id)),
  };
};

export const stamp = (): BuildStamp => ({
  engine: ENGINE_VERSION,
  data: env.DATA_VERSION,
  protocol: PROTOCOL,
});

export interface Room {
  id: string;
  stub: DurableObjectStub<GameRoom>;
}

/** A room as `GroupRoom` makes one. */
export async function newRoom(over: Partial<RoomInit> = {}): Promise<Room> {
  const stub = env.GAME.get(env.GAME.newUniqueId());
  const init: RoomInit = {
    seats: {
      p1: { token: TOKENS.p1, name: NAMES.p1 },
      p2: { token: TOKENS.p2, name: NAMES.p2 },
    },
    group: await groupHash(env.GROUP_SECRET),
    format: 'standard',
    ...over,
  };
  const res = await stub.fetch('https://game/init', { method: 'POST', body: JSON.stringify(init) });
  expect(res.status).toBe(204);
  return { id: stub.id.toString(), stub };
}

/**
 * A group in place of `GroupRoom`, keeping its side of group-link.ts. `failing` calls reject, and
 * while `held` is set they wait for it.
 */
export class FakeGroup implements GameGroup {
  readonly asked: NewGame[] = [];
  readonly done: Parameters<GameGroup['gameDone']>[0][] = [];
  failing = 0;
  held: Promise<void> | undefined;
  answer: Awaited<ReturnType<GameGroup['newGame']>> = { ok: true };
  private readonly made = new Set<string>();

  /** Every room talks to this group until the test ends, which must be with `endRooms`. */
  static install(): FakeGroup {
    const group = new FakeGroup();
    vi.spyOn(groups, 'of').mockReturnValue(group);
    return group;
  }

  private async meet(): Promise<void> {
    if (this.held) await this.held;
    if (this.failing > 0) {
      this.failing--;
      throw new Error('the group is away');
    }
  }

  async newGame(ask: NewGame): ReturnType<GameGroup['newGame']> {
    this.asked.push(ask);
    await this.meet();
    if (this.made.has(ask.game)) return { ok: true };
    if (!this.answer.ok) return this.answer;
    const room = env.GAME.get(env.GAME.idFromString(ask.game));
    const res = await room.fetch('https://game/init', {
      method: 'POST',
      body: JSON.stringify(ask.init),
    });
    expect(res.status).toBe(204);
    this.made.add(ask.game);
    return { ok: true };
  }

  async gameDone(done: Parameters<GameGroup['gameDone']>[0]): Promise<void> {
    this.done.push(done);
    await this.meet();
  }
}

/**
 * For `afterEach`, in place of `vi.restoreAllMocks()`: deletes every room, and its alarm with it. A
 * room outlives its test, and one that still has something to say would say it to the group of a later
 * test: `pass(5000)` before a game ends is enough for its alarm to ring 5 real seconds from then.
 */
export async function endRooms(): Promise<void> {
  await reset();
  vi.restoreAllMocks();
}

/**
 * Moves the room's clock, and the test's, forward. The runtime's own clock does not move, so an alarm
 * set after this rings that much later, unless the test runs it.
 */
export function pass(ms: number): void {
  const now = Date.now;
  const from = now();
  const real = performance.now();
  vi.spyOn(Date, 'now').mockImplementation(() => from + ms + (performance.now() - real));
}

/**
 * Every client pings, as the app does, but those of the seats in `asleep`: their sockets stay open and
 * silent. The runtime stamps a real ping with the real time, which `pass` does not move. `last` is when
 * they pinged last.
 */
export function clientsPing(asleep: PlayerId[] = [], last = () => Date.now()): void {
  vi.spyOn(pings, 'last').mockImplementation((_ctx, ws) => {
    const { seat } = ws.deserializeAttachment() as { seat?: PlayerId };
    return seat && asleep.includes(seat) ? 0 : last();
  });
}

export type Msg<T extends GameServerMsg['t']> = Extract<GameServerMsg, { t: T }>;

export class Client extends TestSocket<GameClientMsg, GameServerMsg> {
  static async open(id: string): Promise<Client> {
    return new Client(await openSocket(`/game/${id}`));
  }

  static async join(id: string, seat: PlayerId, token: string = TOKENS[seat]): Promise<Client> {
    const c = await Client.open(id);
    c.send({ t: 'hello', token, stamp: stamp() });
    return c;
  }

  /** The next message, which must be a `t`. A `waiting` comes at its own time: it is passed over. */
  async get<T extends GameServerMsg['t']>(t: T): Promise<Msg<T>> {
    let m = await this.next();
    while (m.t === 'waiting' && t !== 'waiting') m = await this.next();
    expect(m.t, JSON.stringify(m).slice(0, 200)).toBe(t);
    return m as Msg<T>;
  }

  async state(): Promise<SeatSnapshot> {
    return (await this.get('state')).snapshot;
  }

  async refused(code: RefusalCode): Promise<string> {
    const m = await this.get('refused');
    expect(m).toMatchObject({ code });
    return m.message;
  }

  /**
   * Nothing came but the answers already read. Asks something the room always refuses: it answers a
   * socket in order, so anything sent to it earlier would come first.
   */
  async quiet(): Promise<void> {
    this.sendRaw('{"t":"act"}');
    await this.refused('illegal');
  }
}

export interface Table extends Room {
  p1: Client;
  p2: Client;
  /** The latest snapshot of each seat. */
  now: Record<PlayerId, SeatSnapshot>;
  /** How it ended, as each seat was told, once `step` played the last move. */
  over?: Record<PlayerId, Msg<'over'>>;
}

/** Both players seated and the game started. */
export async function startGame(decks = { p1: metaDeck(0), p2: metaDeck(1) }): Promise<Table> {
  const room = await newRoom();
  const p1 = await Client.join(room.id, 'p1');
  const p2 = await Client.join(room.id, 'p2');
  p1.send({ t: 'deck', deck: decks.p1 });
  p2.send({ t: 'deck', deck: decks.p2 });
  return { ...room, p1, p2, now: { p1: await p1.state(), p2: await p2.state() } };
}

let n = 0;
export const intent = (): string => `t${(n++).toString(36)}`;

export const actOf = (action: Action, at: number, intentId = intent()): GameClientMsg => ({
  t: 'act',
  action,
  intentId,
  at,
});

/** The decider plays `pick` of their own legal actions; both seats read their new state. */
export async function step(
  t: Table,
  pick: (actions: Action[]) => Action = (a) => a[0]!,
  intentId = intent(),
): Promise<{ seat: PlayerId; msg: GameClientMsg }> {
  const seat = t.now.p1.decider!;
  const { view, actionCount } = t.now[seat];
  const msg = actOf(pick(view.actions), actionCount, intentId);
  t[seat].send(msg);
  t.now = { p1: await t.p1.state(), p2: await t.p2.state() };
  if (!t.now.p1.decider) t.over = { p1: await t.p1.get('over'), p2: await t.p2.get('over') };
  return { seat, msg };
}

export const other = (p: PlayerId): PlayerId => (p === 'p1' ? 'p2' : 'p1');

export const stored = <T>(room: Room, key: string): Promise<T | undefined> =>
  runInDurableObject(room.stub, (_room, state) => state.storage.get<T>(key));

/** Everything the room keeps. */
export const everything = (room: Room): Promise<Record<string, unknown>> =>
  runInDurableObject(room.stub, async (_r, state) =>
    Object.fromEntries(await state.storage.list()),
  );

let rng = 1;
/** Random legal play that never concedes. */
export const random = (actions: Action[]): Action => {
  const options = actions.filter((a) => a.type !== 'concede');
  rng = (Math.imul(rng, 1103515245) + 12345) >>> 0;
  return options[(rng >>> 8) % options.length]!;
};

export async function playOn(t: Table, moves: number): Promise<void> {
  for (let i = 0; i < moves && t.now.p1.decider; i++) await step(t, random);
}
