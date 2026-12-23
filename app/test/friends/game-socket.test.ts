import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { refusal } from '../../../server/src/refusals.ts';
import type { GameServerMsg, RefusalCode } from '../../../server/src/protocol.ts';
import { GameSocket } from '../../src/friends/game-socket.ts';
import { OPEN_MS, PING_MS, PONG_MS } from '../../src/friends/live-socket.ts';
import { FakeSocket } from './fake-socket.ts';

const STAMP = { engine: 'e', data: 'd', protocol: 1 };
const ANSWER: GameServerMsg = { t: 'cancelled' };

let page: EventTarget & { visibilityState: string };
let win: EventTarget;
beforeEach(() => {
  vi.useFakeTimers();
  FakeSocket.install();
  page = Object.assign(new EventTarget(), { visibilityState: 'visible' });
  win = new EventTarget();
  vi.stubGlobal('document', page);
  vi.stubGlobal('window', win);
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

function connected() {
  const socket = new GameSocket();
  const heard: string[] = [];
  socket.on({
    greeted: () => heard.push('greeted'),
    message: (m) => heard.push(m.t),
    status: () => heard.push(socket.status),
  });
  socket.connect('wss://friends.test/game/1', 'token', STAMP);
  FakeSocket.last.open();
  return { socket, heard };
}

describe('GameSocket', () => {
  it('says hello first, and tells an open connection from an answered one', () => {
    const { socket, heard } = connected();
    expect(FakeSocket.last.url).toBe('wss://friends.test/game/1');
    expect(FakeSocket.last.messages).toEqual([{ t: 'hello', token: 'token', stamp: STAMP }]);
    expect([socket.status, socket.greeted]).toEqual(['open', false]);
    FakeSocket.last.say(ANSWER);
    expect(socket.greeted).toBe(true);
    expect(heard).toEqual(['connecting', 'open', 'greeted', 'cancelled']);
  });

  it('comes back after 1 s, then 2 s, doubling to 30 s, and from 1 s again after a good hello', () => {
    const { socket } = connected();
    const waits: number[] = [];
    const next = () => {
      FakeSocket.last.break();
      const n = FakeSocket.all.length;
      let ms = 0;
      while (FakeSocket.all.length === n) {
        vi.advanceTimersByTime(500);
        ms += 500;
      }
      waits.push(ms / 1000);
    };
    for (let i = 0; i < 7; i++) next();
    expect(waits).toEqual([1, 2, 4, 8, 16, 30, 30]);
    // Open is not enough: a room that closes with 1011 opens first.
    FakeSocket.last.open();
    next();
    expect(waits.at(-1)).toBe(30);
    FakeSocket.last.open();
    FakeSocket.last.say(ANSWER);
    next();
    expect(waits.at(-1)).toBe(1);
    expect(socket.status).toBe('lost');
    FakeSocket.last.open();
    expect(FakeSocket.last.messages).toEqual([{ t: 'hello', token: 'token', stamp: STAMP }]);
  });

  it('pings, and drops a connection that does not answer', () => {
    const { socket } = connected();
    const ws = FakeSocket.last;
    vi.advanceTimersByTime(PING_MS);
    expect(ws.sent.at(-1)).toBe('ping');
    ws.say('pong');
    vi.advanceTimersByTime(PONG_MS);
    expect(socket.status).toBe('open');
    vi.advanceTimersByTime(PING_MS - PONG_MS);
    // Any message will do.
    ws.say(ANSWER);
    vi.advanceTimersByTime(PONG_MS);
    expect(socket.status).toBe('open');
    vi.advanceTimersByTime(PING_MS);
    expect(socket.status).toBe('lost');
    expect(ws.closed).toBe(true);
    vi.advanceTimersByTime(1000);
    expect(FakeSocket.all).toHaveLength(2);
    // What the dead one still says is not heard.
    ws.say(ANSWER);
    expect(socket.greeted).toBe(false);
  });

  it('gives up an attempt that never connects', () => {
    const socket = new GameSocket();
    socket.connect('wss://friends.test/game/1', 'token', STAMP);
    vi.advanceTimersByTime(OPEN_MS);
    expect(socket.status).toBe('lost');
    vi.advanceTimersByTime(1000);
    expect(FakeSocket.all).toHaveLength(2);
  });

  it('looks at once when the page is seen again or the device is online', () => {
    const { socket } = connected();
    page.visibilityState = 'hidden';
    page.dispatchEvent(new Event('visibilitychange'));
    expect(FakeSocket.last.sent).not.toContain('ping');
    page.visibilityState = 'visible';
    page.dispatchEvent(new Event('visibilitychange'));
    expect(FakeSocket.last.sent.at(-1)).toBe('ping');
    vi.advanceTimersByTime(PONG_MS);
    expect(socket.status).toBe('lost');
    // It does not wait for its pause either.
    win.dispatchEvent(new Event('online'));
    expect(FakeSocket.all).toHaveLength(2);
    win.dispatchEvent(new Event('online'));
    vi.advanceTimersByTime(5000);
    expect(FakeSocket.all).toHaveLength(2);
  });

  it.each<RefusalCode>(['not-a-player', 'bad-link', 'update-required', 'over'])(
    'stops for good when hello is refused with %s',
    (code) => {
      const { socket } = connected();
      FakeSocket.last.say(refusal(code));
      expect([socket.status, socket.refused?.code]).toEqual(['stopped', code]);
      win.dispatchEvent(new Event('online'));
      vi.advanceTimersByTime(10 * 60_000);
      expect(FakeSocket.all).toHaveLength(1);
      expect(FakeSocket.last.closed).toBe(true);
    },
  );

  it('does not stop for a move that comes after the end', () => {
    const { socket, heard } = connected();
    FakeSocket.last.say(ANSWER);
    FakeSocket.last.say(refusal('over'));
    expect(socket.status).toBe('open');
    expect(heard.at(-1)).toBe('refused');
  });

  it('sends nothing without a connection, and is closed for good', () => {
    const { socket } = connected();
    expect(socket.send({ t: 'rewind-ask' })).toBe(true);
    FakeSocket.last.break();
    expect(socket.send({ t: 'rewind-ask' })).toBe(false);
    socket.close();
    win.dispatchEvent(new Event('online'));
    page.dispatchEvent(new Event('visibilitychange'));
    vi.advanceTimersByTime(10 * 60_000);
    expect([socket.status, FakeSocket.all.length]).toEqual(['closed', 1]);
    expect(vi.getTimerCount()).toBe(0);
  });
});
