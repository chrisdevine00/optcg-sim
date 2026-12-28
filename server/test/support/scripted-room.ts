/**
 * Test support: a real room whose two players follow a script, so that the same script can be played
 * in two rooms and what a seat was sent compared to the byte. The clock stands still but for the
 * script, and the room's random numbers are given, so nothing differs that the cards did not make so.
 */
import { evictDurableObject, runDurableObjectAlarm, runInDurableObject } from 'cloudflare:test';
import type { PlayerId } from '@optcg/engine';
import { vi } from 'vitest';
import type { SessionRecord } from '../../../app/src/session/index.ts';
import type { GameClientMsg, GameServerMsg, SeatSnapshot } from '../../src/protocol.ts';
import { RoomStore } from '../../src/room-store.ts';
import { formatOf, type Decks, type Kind } from './games.ts';
import { Client, newRoom, type Room } from './room.ts';
import type { Setup } from './twin.ts';
import { until } from './socket.ts';

const SEATS = ['p1', 'p2'] as const;

export type Step =
  | { do: 'send'; seat: PlayerId; msg: GameClientMsg }
  | { do: 'leave' | 'join'; seat: PlayerId }
  /** Time goes by, and the room's alarm comes. */
  | { do: 'wait'; ms: number }
  /** The room is evicted; the sockets stay. */
  | { do: 'sleep' };

/** Ahead of the real clock, so no alarm comes but by `wait`. The same for every room of a file. */
const START = Date.now() + 60 * 60 * 1000;

/** Every game made from now on draws this `entropy` and `seed`, until mocks are restored. */
export function giveRandom({ entropy, seed }: Pick<Setup, 'entropy' | 'seed'>): void {
  vi.spyOn(crypto, 'getRandomValues').mockImplementation(((into: Uint8Array | Uint32Array) => {
    if (into instanceof Uint32Array) return into.fill(seed);
    if (into.length !== 16) throw new Error('a draw this test does not know');
    into.set([...entropy!.matchAll(/../g)].map(([hex]) => parseInt(hex, 16)));
    return into;
  }) as typeof crypto.getRandomValues);
}

export class ScriptedRoom {
  /** What each seat was sent, by step. */
  readonly got: Record<PlayerId, string[]>[] = [];
  /** The latest snapshot of each seat. */
  readonly now = {} as Record<PlayerId, SeatSnapshot>;
  private waited = 0;

  private constructor(
    readonly room: Room,
    private readonly clients: Record<PlayerId, Client | undefined>,
  ) {}

  /** A room with both seats taken, which will draw `entropy` and `seed`. No deck is in yet. */
  static async open(kind: Kind, random: Pick<Setup, 'entropy' | 'seed'>): Promise<ScriptedRoom> {
    giveRandom(random);
    const clients = { p1: undefined, p2: undefined };
    const room = await newRoom({ format: formatOf(kind) });
    const r = new ScriptedRoom(room, clients);
    vi.spyOn(Date, 'now').mockImplementation(() => START + r.waited);
    for (const seat of SEATS) await r.take({ do: 'join', seat });
    return r;
  }

  /** The two decks go in, the first seat's first, and the game starts. */
  async start(decks: Decks): Promise<void> {
    for (const seat of SEATS)
      await this.take({ do: 'send', seat, msg: { t: 'deck', ...decks[seat] } });
  }

  /** One step, and everything the room says to it. */
  async take(step: Step): Promise<void> {
    let first: PlayerId = 'p1';
    if (step.do === 'send') {
      first = step.seat;
      this.clients[first]!.send(step.msg);
    } else if (step.do === 'join') {
      first = step.seat;
      this.clients[first] = await Client.join(this.room.id, first);
    } else if (step.do === 'leave') {
      const open = await this.sockets();
      this.clients[step.seat]!.close();
      this.clients[step.seat] = undefined;
      await until(async () => {
        if ((await this.sockets()) >= open) throw new Error('the socket is still open');
      });
    } else if (step.do === 'wait') {
      this.waited += step.ms;
      await runDurableObjectAlarm(this.room.stub);
    } else {
      await evictDurableObject(this.room.stub);
    }
    // The seat that did something first: once it has its answer, the other's was sent too.
    const got: Record<PlayerId, string[]> = { p1: [], p2: [] };
    for (const seat of first === 'p1' ? SEATS : (['p2', 'p1'] as const)) {
      got[seat] = await this.heard(seat);
      for (const text of got[seat]) {
        const m = JSON.parse(text) as GameServerMsg;
        if (m.t === 'state') this.now[seat] = m.snapshot;
      }
    }
    this.got.push(got);
  }

  /** Everything sent to a seat since the last time. */
  private async heard(seat: PlayerId): Promise<string[]> {
    const c = this.clients[seat];
    if (!c) return [];
    // Always refused, in words no script asks for, and in order: what comes before it is all there is.
    c.sendRaw('{"t":"deck"}');
    const from = c.heard;
    let m: GameServerMsg;
    do m = await c.next();
    while (m.t !== 'refused' || m.code !== 'bad-deck');
    return c.raw.slice(from, c.heard - 1);
  }

  private sockets = (): Promise<number> =>
    runInDurableObject(
      this.room.stub,
      (_r, s) => s.getWebSockets().filter((ws) => ws.readyState === WebSocket.OPEN).length,
    );

  record(): Promise<SessionRecord> {
    return runInDurableObject(this.room.stub, (_r, s) => new RoomStore(s.storage).record());
  }
}
