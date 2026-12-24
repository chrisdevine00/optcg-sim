/**
 * The friends server, played by the test: it answers a page's WebSockets as the real one does where the
 * pages depend on it, and says anything else only when the test tells it to. Its rules are tested in
 * server/test; here it is only the other end.
 */
import { readFileSync } from 'node:fs';
import type { Page, WebSocketRoute } from '@playwright/test';
import type {
  GameClientMsg,
  GameServerMsg,
  GroupClientMsg,
  GroupServerMsg,
  Member,
} from '../../server/src/protocol.ts';
import { ENDS_FILE, START_FILE, THEIRS_FILE, type Ends } from './start-file.ts';

export const member = (name: string, more: Partial<Member> = {}): Member => ({
  name,
  online: true,
  playing: false,
  ...more,
});

export class FakeServer {
  /** Every address a page connected to. */
  readonly addresses: URL[] = [];
  /** What came in, oldest first, without the pings. */
  readonly toGroup: GroupClientMsg[] = [];
  readonly toGame: GameClientMsg[] = [];
  /** What the next `welcome` says. */
  members: Member[] = [member('Ana'), member('Ben')];
  game: string | undefined;
  /**
   * `waiting`: a room without a game says nothing to `hello`. `silent`: nor does a slow one. `over`: it
   * says how it ended. `gone`: it was deleted. `older`: the server is of an older build than the page.
   */
  room: 'waiting' | 'playing' | 'silent' | 'over' | 'gone' | 'older' = 'waiting';
  private end: keyof Ends = 'rules';
  /** The server was updated since a game ended, and can no longer show its board. */
  noBoard = false;
  /** What Ben is called at the table. */
  ben = 'Ben';
  /** Every connection ends at once. */
  down = false;
  private group: WebSocketRoute | null = null;
  private table: WebSocketRoute | null = null;

  static async on(page: Page): Promise<FakeServer> {
    const server = new FakeServer();
    await page.routeWebSocket(/^wss:\/\/friends\.test\//, (ws) => server.connect(ws));
    return server;
  }

  private connect(ws: WebSocketRoute): void {
    const url = new URL(ws.url());
    this.addresses.push(url);
    if (this.down) return void ws.close();
    const isGroup = url.pathname === '/group';
    if (isGroup) this.group = ws;
    else this.table = ws;
    ws.onMessage((data) => {
      if (data === 'ping') return ws.send('pong');
      const msg = JSON.parse(String(data)) as GroupClientMsg | GameClientMsg;
      if (isGroup) this.fromGroup(msg as GroupClientMsg);
      else this.fromTable(msg as GameClientMsg);
    });
  }
  private fromGroup(msg: GroupClientMsg): void {
    this.toGroup.push(msg);
    if (msg.t !== 'join') return;
    const { members, game } = this;
    this.tellGroup({ t: 'welcome', token: 'tok', me: 'Ana', members, ...(game ? { game } : {}) });
  }
  private fromTable(msg: GameClientMsg): void {
    this.toGame.push(msg);
    if (msg.t === 'hello' && this.room === 'playing') this.start();
    if (msg.t === 'hello' && this.room === 'over') this.finish(this.end);
    if (msg.t === 'hello' && this.room === 'gone')
      this.tellGame({ t: 'refused', code: 'over', message: 'This game is over.' });
    if (msg.t === 'hello' && this.room === 'older')
      this.tellGame({ t: 'refused', code: 'update-required', message: 'Update to play.' });
    if (msg.t === 'end' && this.room === 'waiting') this.cancel();
  }

  tellGroup(msg: GroupServerMsg): void {
    this.group!.send(JSON.stringify(msg));
  }
  tellGame(msg: GameServerMsg): void {
    if (msg.t === 'state') {
      const names = { ...msg.snapshot.names, p2: this.ben };
      msg = { ...msg, snapshot: { ...msg.snapshot, names } };
    }
    this.table!.send(JSON.stringify(msg));
  }
  /** The two are in this game from now on, or in none. */
  playing(game: string | undefined): void {
    this.game = game;
    const more = { playing: game !== undefined };
    this.members = [member('Ana', more), member('Ben', more)];
  }
  /** Its game is over, or called off: the group hears so. */
  free(): void {
    this.playing(undefined);
    this.tellGroup({ t: 'members', members: this.members });
  }
  /** Both decks are in. */
  start(): void {
    this.room = 'playing';
    this.tellGame(JSON.parse(readFileSync(START_FILE, 'utf8')) as GameServerMsg);
  }
  /** The game has gone on to turn 6. */
  goOn(): void {
    const ends = JSON.parse(readFileSync(ENDS_FILE, 'utf8')) as Ends;
    this.tellGame(ends.ended[0]!);
  }
  /** And now it is Ben's turn. */
  bensTurn(): void {
    this.tellGame(JSON.parse(readFileSync(THEIRS_FILE, 'utf8')) as GameServerMsg);
  }
  /** Ben is thinking, or away, since so many minutes. */
  waitsForBen(connected: boolean, minutes = 0): void {
    const now = Date.now();
    this.tellGame({ t: 'waiting', for: this.ben, connected, since: now - minutes * 60_000, now });
  }
  /** The table's connection ends, and no new one is let in. */
  dropTable(): void {
    this.down = true;
    void this.table!.close();
  }
  /** It is over: whoever opens it from now on hears so. */
  endsWith(how: keyof Ends): void {
    this.room = 'over';
    this.end = how;
  }
  /** And whoever has it open hears it now. */
  finish(how: keyof Ends): void {
    this.endsWith(how);
    const ends = JSON.parse(readFileSync(ENDS_FILE, 'utf8')) as Ends;
    for (const msg of ends[how]) if (msg.t !== 'state' || !this.noBoard) this.tellGame(msg);
  }
  /** One of the two called it off. */
  cancel(): void {
    this.playing(undefined);
    this.tellGame({ t: 'cancelled' });
  }
}
