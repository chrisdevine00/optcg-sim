/** The group's connection: what it has of its own beside `GameSocket` (game-socket.test.ts has the rest). */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { refusal } from '../../../server/src/refusals.ts';
import type { GroupServerMsg, RefusalCode } from '../../../server/src/protocol.ts';
import { GroupSocket } from '../../src/friends/group-socket.ts';
import { PING_MS, PONG_MS } from '../../src/friends/live-socket.ts';
import { FakeSocket } from './fake-socket.ts';

const WELCOME: GroupServerMsg = { t: 'welcome', token: 'new', me: 'Ana', members: [] };

beforeEach(() => {
  vi.useFakeTimers();
  FakeSocket.install();
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

function connected(token?: string) {
  const socket = new GroupSocket();
  const heard: string[] = [];
  socket.on({
    greeted: () => heard.push('greeted'),
    message: (m) => heard.push(m.t),
    status: () => heard.push(socket.status),
  });
  socket.connect('https://friends.test', 'a+b/c d', 'Ana', token);
  FakeSocket.last.open();
  return { socket, heard };
}

describe('GroupSocket', () => {
  it('opens the group of the secret, and joins first', () => {
    const { heard } = connected();
    expect(FakeSocket.last.url).toBe('wss://friends.test/group?k=a%2Bb%2Fc%20d');
    expect(FakeSocket.last.messages).toEqual([{ t: 'join', name: 'Ana' }]);
    FakeSocket.last.say(WELCOME);
    expect(heard).toEqual(['connecting', 'open', 'greeted', 'welcome']);
    connected('old');
    expect(FakeSocket.last.messages).toEqual([{ t: 'join', name: 'Ana', token: 'old' }]);
  });

  it('joins again as the same device after the connection was lost', () => {
    const { socket } = connected();
    FakeSocket.last.say(WELCOME);
    socket.joinedAs('Ana', 'new');
    vi.advanceTimersByTime(PING_MS + PONG_MS);
    expect(socket.status).toBe('lost');
    vi.advanceTimersByTime(1000);
    FakeSocket.last.open();
    expect(FakeSocket.last.messages).toEqual([{ t: 'join', name: 'Ana', token: 'new' }]);
  });

  it.each<RefusalCode>(['bad-link', 'update-required', 'bad-name', 'limit'])(
    'stops when joining is refused with %s',
    (code) => {
      const { socket } = connected();
      FakeSocket.last.say(refusal(code));
      FakeSocket.last.break();
      vi.advanceTimersByTime(10 * 60_000);
      expect([socket.status, socket.refused?.code]).toEqual(['stopped', code]);
      expect(FakeSocket.all).toHaveLength(1);
    },
  );

  it('once joined, stops only when the link was reset', () => {
    const { socket, heard } = connected();
    FakeSocket.last.say(WELCOME);
    for (const code of ['busy', 'limit'] as const) FakeSocket.last.say(refusal(code));
    expect(socket.status).toBe('open');
    expect(heard.slice(-2)).toEqual(['refused', 'refused']);
    FakeSocket.last.say(refusal('bad-link'));
    expect(socket.status).toBe('stopped');
  });
});
