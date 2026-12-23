/**
 * The connection to a friend game's room: it says `hello`, notices when the other end is gone, and comes
 * back by itself. It knows nothing of the game (friend-link.ts does); it only tells a connection whose
 * `hello` was answered from one that is merely open.
 */
import type { GameClientMsg, GameServerMsg, Refused } from '../../../server/src/protocol.ts';

type Hello = Extract<GameClientMsg, { t: 'hello' }>;

/** The server answers these without waking the game, and expects one this often (protocol.ts). */
export const PING_MS = 25_000;
/**
 * A ping with no answer for this long means that the connection is gone. A phone that changes networks
 * or wakes up keeps a dead socket open for minutes, and nothing says so. Ten seconds is far more than a
 * slow mobile connection takes for a few bytes, and a wrong guess costs only a reconnect.
 */
export const PONG_MS = 10_000;
/** An attempt that has not connected by now is given up. */
export const OPEN_MS = 15_000;
/** The pause before another attempt: a second, twice as long each time, at most this. */
export const RETRY_MAX_MS = 30_000;

/** Refusals no new connection changes. `over` is one when it answers `hello`: the room is gone. */
const FINAL: ReadonlySet<string> = new Set(['not-a-player', 'bad-link', 'update-required']);

export interface GameSocketHandler {
  /** `hello` was answered on a new connection. Its answer is given to `message` next. */
  greeted(): void;
  message(msg: GameServerMsg): void;
  /** `status` changed. */
  status(): void;
}

export class GameSocket {
  /** `lost`: it was open, or could not be, and is being tried again. `stopped`: refused for good. */
  status: 'closed' | 'connecting' | 'open' | 'lost' | 'stopped' = 'closed';
  /** `hello` was answered on this connection. A room still waiting for decks does not answer it. */
  greeted = false;
  /** Why it stopped. */
  refused: Refused | null = null;
  /**
   * What is sent on this connection may be what ended the last one, so a good `hello` alone does not
   * make the pauses short again: `settled` does.
   */
  unsettled = false;

  private url = '';
  private hello: Hello | null = null;
  private handler: GameSocketHandler | null = null;
  private ws: WebSocket | null = null;
  private tries = 0;
  private retry: ReturnType<typeof setTimeout> | undefined;
  private opening: ReturnType<typeof setTimeout> | undefined;
  private pinging: ReturnType<typeof setInterval> | undefined;
  private silence: ReturnType<typeof setTimeout> | undefined;

  on(handler: GameSocketHandler): void {
    this.handler = handler;
  }

  connect(url: string, token: string, stamp: Hello['stamp']): void {
    this.close();
    this.url = url;
    this.hello = { t: 'hello', token, stamp };
    this.settled();
    this.refused = null;
    if (typeof window !== 'undefined') window.addEventListener('online', this.check);
    if (typeof document !== 'undefined')
      document.addEventListener('visibilitychange', this.onVisible);
    this.set('connecting');
    this.open();
  }

  /** False when there is no connection: the message was not sent. */
  send(msg: GameClientMsg): boolean {
    if (this.status !== 'open' || !this.ws) return false;
    this.ws.send(JSON.stringify(msg));
    return true;
  }

  /** This connection does what the last one did not: the next pause is a short one. */
  settled(): void {
    this.unsettled = false;
    this.tries = 0;
  }

  /** The room is gone, so no connection to it is of use. */
  stop(refused: Refused): void {
    this.refused = refused;
    this.end('stopped');
  }

  /** For good, unless `connect` is called again. */
  close(): void {
    this.end('closed');
  }

  private set(status: GameSocket['status']): void {
    if (this.status === status) return;
    this.status = status;
    this.handler?.status();
  }

  private open(): void {
    const ws = new WebSocket(this.url);
    this.ws = ws;
    this.greeted = false;
    this.opening = setTimeout(() => this.lose(), OPEN_MS);
    ws.onopen = () => {
      if (ws !== this.ws) return;
      clearTimeout(this.opening);
      ws.send(JSON.stringify(this.hello));
      this.pinging = setInterval(this.check, PING_MS);
      this.set('open');
    };
    ws.onmessage = (e: MessageEvent) => {
      if (ws === this.ws) this.receive(String(e.data));
    };
    ws.onclose = ws.onerror = () => {
      if (ws === this.ws) this.lose();
    };
  }

  private receive(data: string): void {
    // Whatever it is, the other end is there.
    clearTimeout(this.silence);
    this.silence = undefined;
    if (data === 'pong') {
      if (!this.unsettled) this.tries = 0;
      return;
    }
    let msg: GameServerMsg;
    try {
      msg = JSON.parse(data) as GameServerMsg;
    } catch {
      return;
    }
    if (msg.t === 'refused' && (FINAL.has(msg.code) || (msg.code === 'over' && !this.greeted))) {
      this.stop(msg);
      return;
    }
    // Any other refusal is about something sent after `hello`, in a room that does not answer that yet.
    if (!this.greeted && msg.t !== 'refused') {
      this.greeted = true;
      this.handler?.greeted();
      if (!this.unsettled) this.tries = 0;
    }
    this.handler?.message(msg);
  }

  /** Is the other end still there? Asked every `PING_MS`, and at once when the device is back. */
  private readonly check = (): void => {
    if (this.status === 'lost' && !this.ws) {
      clearTimeout(this.retry);
      this.open();
    } else if (this.status === 'open' && this.silence === undefined) {
      this.silence = setTimeout(() => this.lose(), PONG_MS);
      this.ws?.send('ping');
    }
  };
  private readonly onVisible = (): void => {
    if (document.visibilityState === 'visible') this.check();
  };

  /** The connection is gone, or never came: try again after a pause. */
  private lose(): void {
    this.drop();
    this.retry = setTimeout(() => this.open(), Math.min(1000 * 2 ** this.tries, RETRY_MAX_MS));
    this.tries++;
    this.set('lost');
  }

  /** Forgets the socket. A dead one takes a long time to say that it is closed, so nobody waits. */
  private drop(): void {
    const { ws } = this;
    this.ws = null;
    this.greeted = false;
    clearTimeout(this.retry);
    clearTimeout(this.opening);
    clearInterval(this.pinging);
    clearTimeout(this.silence);
    this.silence = undefined;
    ws?.close();
  }

  private end(status: 'closed' | 'stopped'): void {
    this.drop();
    if (typeof window !== 'undefined') window.removeEventListener('online', this.check);
    if (typeof document !== 'undefined')
      document.removeEventListener('visibilitychange', this.onVisible);
    this.set(status);
  }
}
