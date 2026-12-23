/** A `WebSocket` for tests: the test is the other end. */
import { vi } from 'vitest';
import type { GameServerMsg, GroupServerMsg } from '../../../server/src/protocol.ts';

export class FakeSocket {
  static all: FakeSocket[] = [];
  static get last(): FakeSocket {
    return FakeSocket.all.at(-1)!;
  }
  /** Every socket the code opens from now on is one of these. */
  static install(): void {
    FakeSocket.all = [];
    vi.stubGlobal('WebSocket', FakeSocket);
  }

  readonly sent: string[] = [];
  closed = false;
  onopen: (() => void) | null = null;
  onmessage: ((e: { data: string }) => void) | null = null;
  onclose: (() => void) | null = null;
  onerror: (() => void) | null = null;
  /** What to do with a message, as it is sent. */
  onsend: ((data: string) => void) | null = null;

  constructor(readonly url: string) {
    FakeSocket.all.push(this);
  }
  send(data: string): void {
    this.sent.push(data);
    this.onsend?.(data);
  }
  /** As a real one: closing says nothing at once. */
  close(): void {
    this.closed = true;
  }

  open(): void {
    this.onopen?.();
  }
  say(msg: GameServerMsg | GroupServerMsg | 'pong'): void {
    this.onmessage?.({ data: msg === 'pong' ? msg : JSON.stringify(msg) });
  }
  /** The other end, or the network, ends it. */
  break(): void {
    this.closed = true;
    this.onclose?.();
  }
  /** What was sent, without the pings. */
  get messages(): Record<string, unknown>[] {
    return this.sent
      .filter((x) => x !== 'ping')
      .map((x) => JSON.parse(x) as Record<string, unknown>);
  }
}
