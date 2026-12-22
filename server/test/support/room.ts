/** Test support: a game room with two seats, and a fake client on a real WebSocket. */
import { env, exports } from 'cloudflare:workers';
import { ENGINE_VERSION, type Action, type DeckSpec, type PlayerId } from '@optcg/engine';
import { expect } from 'vitest';
import meta from '../../../ai/test/fixtures/meta-lists.pinned.json';
import type { GameRoom, RoomInit } from '../../src/game-room.ts';
import type {
  BuildStamp,
  GameClientMsg,
  GameServerMsg,
  RefusalCode,
  SeatSnapshot,
} from '../../src/protocol.ts';

export const TOKENS = { p1: 'token-of-ana', p2: 'token-of-ben' } as const;
export const NAMES = { p1: 'Ana', p2: 'Ben' } as const;

export const metaDeck = (archetype: number): DeckSpec => {
  const list = meta.archetypes[archetype]!.lists[0]!;
  return {
    leader: list.leader,
    main: list.main.flatMap((c) => Array.from({ length: c.count }, () => c.id)),
  };
};

export const stamp = (): BuildStamp => ({ engine: ENGINE_VERSION, data: env.DATA_VERSION });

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
    group: 'group-hash',
    format: 'standard',
    ...over,
  };
  const res = await stub.fetch('https://game/init', { method: 'POST', body: JSON.stringify(init) });
  expect(res.status).toBe(204);
  return { id: stub.id.toString(), stub };
}

export type StateMsg = Extract<GameServerMsg, { t: 'state' }>;

export class Client {
  /** Every message received, as sent. */
  readonly raw: string[] = [];
  private read = 0;
  private wake: (() => void) | undefined;
  closed = false;

  constructor(private readonly ws: WebSocket) {
    ws.addEventListener('message', (e) => {
      this.raw.push(String(e.data));
      this.wake?.();
    });
    ws.addEventListener('close', () => {
      this.closed = true;
      this.wake?.();
    });
    ws.accept();
  }

  static async open(id: string): Promise<Client> {
    const res = await exports.default.fetch(`https://friends.test/game/${id}`, {
      headers: { Upgrade: 'websocket' },
    });
    expect(res.status).toBe(101);
    return new Client(res.webSocket!);
  }

  static async join(id: string, seat: PlayerId): Promise<Client> {
    const c = await Client.open(id);
    c.send({ t: 'hello', token: TOKENS[seat], stamp: stamp() });
    return c;
  }

  send(msg: GameClientMsg): void {
    this.ws.send(JSON.stringify(msg));
  }

  sendRaw(data: string | ArrayBuffer): void {
    this.ws.send(data);
  }

  close(): void {
    this.ws.close(1000);
  }

  /** The next message not read yet. */
  async next(): Promise<GameServerMsg> {
    const until = Date.now() + 5000;
    while (this.read >= this.raw.length) {
      if (this.closed) throw new Error('the socket closed');
      if (Date.now() > until) throw new Error('no message came');
      await new Promise<void>((resolve) => {
        this.wake = resolve;
        setTimeout(resolve, 200);
      });
    }
    return JSON.parse(this.raw[this.read++]!) as GameServerMsg;
  }

  async state(): Promise<SeatSnapshot> {
    const m = await this.next();
    expect(m.t, JSON.stringify(m).slice(0, 200)).toBe('state');
    return (m as StateMsg).snapshot;
  }

  async refused(code: RefusalCode): Promise<string> {
    const m = await this.next();
    expect(m).toMatchObject({ t: 'refused', code });
    return (m as Extract<GameServerMsg, { t: 'refused' }>).message;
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
  return { seat, msg };
}
