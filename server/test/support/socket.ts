/** Test support: a client on a real WebSocket, whatever its messages are. */
import { exports } from 'cloudflare:workers';
import { expect, vi } from 'vitest';

/**
 * How long a test waits for what should come at once. On a busy machine the whole process has stood
 * still for more than a second. It is less than any delay of the rooms' own (timing.ts: 10 seconds and
 * more), so that nothing they do on a second try is taken for the first.
 */
const PATIENCE_MS = 5000;

/** Until `check` no longer throws. In place of `vi.waitFor`, which gives up after one second. */
export const until = <T>(check: () => T | Promise<T>): Promise<T> =>
  vi.waitFor(check, { timeout: PATIENCE_MS });

/** The client's end of a WebSocket to the server. */
export async function openSocket(path: string): Promise<WebSocket> {
  const res = await exports.default.fetch(`https://friends.test${path}`, {
    headers: { Upgrade: 'websocket' },
  });
  expect(res.status).toBe(101);
  return res.webSocket!;
}

export class TestSocket<In extends object, Out extends object> {
  /** Every message received, as sent. */
  readonly raw: string[] = [];
  private read = 0;
  private wake: (() => void) | undefined;
  closed = false;
  /** What it was closed with. */
  code: number | undefined;

  constructor(private readonly ws: WebSocket) {
    ws.addEventListener('message', (e) => {
      this.raw.push(String(e.data));
      this.wake?.();
    });
    ws.addEventListener('close', (e) => {
      this.closed = true;
      this.code = e.code;
      this.wake?.();
    });
    ws.accept();
  }

  send(msg: In): void {
    this.ws.send(JSON.stringify(msg));
  }

  sendRaw(data: string | ArrayBuffer): void {
    this.ws.send(data);
  }

  close(): void {
    this.ws.close(1000);
  }

  /** How many messages were read. */
  get heard(): number {
    return this.read;
  }

  /** The next message not read yet. */
  async next(): Promise<Out> {
    const end = Date.now() + PATIENCE_MS;
    while (this.read >= this.raw.length) {
      if (this.closed) throw new Error('the socket closed');
      if (Date.now() > end) throw new Error('no message came');
      await new Promise<void>((resolve) => {
        this.wake = resolve;
        setTimeout(resolve, 200);
      });
    }
    return JSON.parse(this.raw[this.read++]!) as Out;
  }
}
