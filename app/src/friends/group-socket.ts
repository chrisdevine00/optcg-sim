/** The connection to the group (server/src/group-room.ts). What is said on it: lobby.ts. */
import type { GroupClientMsg, GroupServerMsg, Refused } from '../../../server/src/protocol.ts';
import { LiveSocket } from './live-socket.ts';

const FINAL: ReadonlySet<string> = new Set(['bad-link', 'update-required']);

export class GroupSocket extends LiveSocket<GroupServerMsg, GroupClientMsg> {
  private join!: Extract<GroupClientMsg, { t: 'join' }>;

  /** `url`: the server's origin, `https://…`. */
  connect(url: string, secret: string, name: string, token: string | undefined): void {
    this.joinedAs(name, token);
    this.start(`${url.replace(/^http/, 'ws')}/group?k=${encodeURIComponent(secret)}`);
  }
  /** Who this device is on the next connection. */
  joinedAs(name: string, token: string | undefined): void {
    this.join = { t: 'join', name, ...(token === undefined ? {} : { token }) };
  }
  protected greeting(): GroupClientMsg {
    return this.join;
  }
  /** Not joined: the name cannot be used, or there is no room. The same would be said again. */
  protected isFinal({ code }: Refused): boolean {
    return FINAL.has(code) || (!this.greeted && (code === 'bad-name' || code === 'limit'));
  }
}
