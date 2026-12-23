/** The connection to a friend game's room (server/src/game-room.ts). What is said on it: friend-link.ts. */
import type { GameClientMsg, GameServerMsg, Refused } from '../../../server/src/protocol.ts';
import { LiveSocket } from './live-socket.ts';

type Hello = Extract<GameClientMsg, { t: 'hello' }>;

const FINAL: ReadonlySet<string> = new Set(['not-a-player', 'bad-link', 'update-required']);

export class GameSocket extends LiveSocket<GameServerMsg, GameClientMsg> {
  private hello!: Hello;

  connect(url: string, token: string, stamp: Hello['stamp']): void {
    this.hello = { t: 'hello', token, stamp };
    this.start(url);
  }
  protected greeting(): GameClientMsg {
    return this.hello;
  }
  /** `over` is final when it answers `hello`: the room is gone. */
  protected isFinal({ code }: Refused): boolean {
    return FINAL.has(code) || (code === 'over' && !this.greeted);
  }
}
