/** Test support: the group, and fake members on real WebSockets. */
import { listDurableObjectIds, runInDurableObject } from 'cloudflare:test';
import { env } from 'cloudflare:workers';
import { expect, vi } from 'vitest';
import { GameRoom } from '../../src/game-room.ts';
import { groupHash } from '../../src/group-secret.ts';
import type { GroupStored } from '../../src/group-store.ts';
import type {
  ChallengeFormat,
  GroupClientMsg,
  GroupServerMsg,
  Member,
  RefusalCode,
} from '../../src/protocol.ts';
import { openSocket, TestSocket } from './socket.ts';

/** The game rooms made from now on, by their ids. (The list is never cleared, not even by `reset`.) */
export async function newGames(): Promise<() => Promise<string[]>> {
  const all = async () => (await listDurableObjectIds(env.GAME)).map(String);
  const before = new Set(await all());
  return async () => (await all()).filter((id) => !before.has(id)).sort();
}

/** From now on every game room waits before it is made, until the function given is called. */
export function holdRooms(): () => void {
  let release = () => {};
  const held = new Promise<void>((resolve) => (release = resolve));
  const real = GameRoom.prototype.fetch;
  vi.spyOn(GameRoom.prototype, 'fetch').mockImplementation(async function (this: GameRoom, req) {
    await held;
    return real.call(this, req);
  });
  return release;
}

export type GroupMsg<T extends GroupServerMsg['t']> = Extract<GroupServerMsg, { t: T }>;

/** The object of the group with this secret. */
export const groupOf = async (secret = env.GROUP_SECRET) =>
  env.GROUP.get(env.GROUP.idFromName(await groupHash(secret)));

type Stub = Awaited<ReturnType<typeof groupOf>>;

export const kept = async <K extends keyof GroupStored>(
  key: K,
  stub?: Stub,
): Promise<GroupStored[K] | undefined> =>
  runInDurableObject(stub ?? (await groupOf()), (_g, s) => s.storage.kv.get<GroupStored[K]>(key));

export const allKept = async (stub?: Stub): Promise<Record<string, unknown>> =>
  runInDurableObject(stub ?? (await groupOf()), (_g, s) => Object.fromEntries(s.storage.kv.list()));

export const groupAlarm = async (stub?: Stub): Promise<number | null> =>
  runInDurableObject(stub ?? (await groupOf()), (_g, s) => s.storage.getAlarm());

export class Friend extends TestSocket<GroupClientMsg, GroupServerMsg> {
  /** From `welcome`. */
  token = '';
  me = '';

  static async open(secret = env.GROUP_SECRET): Promise<Friend> {
    return new Friend(await openSocket(`/group?k=${encodeURIComponent(secret)}`));
  }

  static async join(name: string, token?: string): Promise<Friend> {
    const f = await Friend.open();
    await f.joinAs(name, token);
    return f;
  }

  async joinAs(name: string, token?: string): Promise<GroupMsg<'welcome'>> {
    this.send({ t: 'join', name, ...(token === undefined ? {} : { token }) });
    const welcome = await this.get('welcome');
    this.token = welcome.token;
    this.me = welcome.me;
    return welcome;
  }

  /** The next message, which must be a `t`. A `members` comes at its own time: it is passed over. */
  async get<T extends GroupServerMsg['t']>(t: T): Promise<GroupMsg<T>> {
    let m = await this.next();
    while (m.t === 'members' && t !== 'members') m = await this.next();
    expect(m.t, JSON.stringify(m)).toBe(t);
    return m as GroupMsg<T>;
  }

  async refused(code: RefusalCode): Promise<void> {
    expect(await this.get('refused')).toMatchObject({ code });
  }

  /** Nothing came but `members` and what was read already: asks what is always refused, in order. */
  async quiet(): Promise<void> {
    this.sendRaw('{"t":"join"}');
    await this.refused('bad-name');
  }

  /** The member list as this device knows it now. */
  async members(): Promise<Member[]> {
    await this.quiet();
    const lists = this.raw
      .map((m) => JSON.parse(m) as GroupServerMsg)
      .filter((m) => m.t === 'welcome' || m.t === 'members');
    return lists.at(-1)!.members;
  }

  /** How many times a member list came after `welcome`. */
  get lists(): number {
    return this.raw.filter((m) => m.startsWith('{"t":"members"')).length;
  }

  challenge(to: string, format: ChallengeFormat = 'standard'): void {
    this.send({ t: 'challenge', to, format });
  }

  answer(challenge: string, accept = true): void {
    this.send({ t: 'answer', challenge, accept });
  }
}
