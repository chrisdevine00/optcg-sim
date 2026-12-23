/**
 * The one private group (ADR 0017): its members, who of them is online, and challenges, which become
 * games. Each game is a room of its own (game-room.ts); this only makes it, and counts its players as
 * playing until the room says it is over.
 *
 * The object sleeps between messages, so nothing that matters is only in memory. Members, challenges
 * and games are in storage (group-store.ts). Who a socket belongs to, and when it last spoke, is on the
 * socket itself.
 *
 * A message is handled without a pause, and what it changes is saved in one write before anyone is
 * told. The one exception is the making of a game, which waits for the new room: see `make`.
 *
 * Never logged: a token, a name, the secret or its hash. A failure is one fixed line.
 */
import { DurableObject } from 'cloudflare:workers';
import type { GameDone, GameGroup, NewGame, NewGameAnswer } from './group-link.ts';
import { readGroupMessage } from './group-message.ts';
import { currentGroup, groupFor } from './group-secret.ts';
import { GroupStore, type Challenge, type Game } from './group-store.ts';
import type { Env } from './index.ts';
import { findMember, joinMember } from './members.ts';
import type { GroupClientMsg, GroupServerMsg, Member, RefusalCode } from './protocol.ts';
import { randomHex } from './random.ts';
import { refusal } from './refusals.ts';
import { SEATS, type RoomInit } from './room-store.ts';
import { acceptSocket, answerPings, isUpgrade, send, sendText } from './sockets.ts';
import {
  CHALLENGE_MS,
  groupDueTimes,
  KEPT_MS,
  MAKING_MS,
  REMEMBER_MS,
  SILENT_MS,
} from './timing.ts';
import { within } from './within.ts';

/** The pause after a failure in what the group does unasked. */
const ALARM_RETRY_MS = 60_000;
const ROOM_AWAY = 'GroupRoom: a call to a game room failed';

type Message<T extends GroupClientMsg['t']> = Extract<GroupClientMsg, { t: T }>;

/** Kept on a socket through a sleep: when it last sent a message, and who joined on it. */
interface Attached {
  at: number;
  device?: Device;
}
interface Device {
  name: string;
  token: string;
}

/**
 * The public way into the group: `/group?k=<secret>`, for a WebSocket. A wrong secret never reaches a
 * Durable Object. Nothing here may log or throw: the platform would put the URL beside it, and the
 * secret is in the URL. So the group gets a URL without it.
 */
export async function openGroup(env: Env, url: URL, request: Request): Promise<Response> {
  const group = await groupFor(env, url.searchParams.get('k'));
  if (!isUpgrade(request))
    return group
      ? new Response('Expected a WebSocket', { status: 426 })
      : new Response('Forbidden', { status: 403 });
  // A browser cannot read the status of an upgrade that failed: this it can.
  if (!group) {
    const { 0: client, 1: ws } = new WebSocketPair();
    ws.accept();
    turnAway(ws);
    return new Response(null, { status: 101, webSocket: client });
  }
  try {
    const stub = env.GROUP.get(env.GROUP.idFromName(group));
    return await stub.fetch(new Request('https://group/socket', request));
  } catch {
    return new Response('Try again later', { status: 503 });
  }
}

function turnAway(ws: WebSocket): void {
  send(ws, refusal('bad-link'));
  ws.close(1008, 'Bad link');
}

export class GroupRoom extends DurableObject<Env> implements GameGroup {
  private readonly store: GroupStore;
  /** The hash of the secret there is now, if any. */
  private hash: string | null = null;
  /** When the alarm is set for, if this instance set it. */
  private alarmAt: number | undefined;
  /** The rooms being waited for: whoever asks for one of them again waits with the first. */
  private readonly making = new Map<string, Promise<boolean>>();

  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    this.store = new GroupStore(ctx.storage);
    answerPings(ctx);
    void ctx.blockConcurrencyWhile(async () => {
      this.hash = await currentGroup(env);
    });
  }

  /** From `openGroup` only. */
  override fetch(): Response {
    // The Worker took the link for right. For a moment after a reset it can be behind, or this can:
    // `bad-link` would be final, so the client tries again.
    if (this.isOld()) {
      this.settle();
      return new Response('Try again later', { status: 503 });
    }
    const { ws, response } = acceptSocket(this.ctx);
    attach(ws, { at: Date.now() });
    this.settle();
    return response;
  }

  override async webSocketMessage(ws: WebSocket, raw: string | ArrayBuffer): Promise<void> {
    const msg = readGroupMessage(raw);
    try {
      if (this.isOld()) return this.settle();
      if (msg === null) return;
      attach(ws, { ...attached(ws), at: Date.now() });
      this.tidy();
      // Sent before it heard that it was closed, maybe by an old group that has just deleted itself.
      if (ws.readyState !== WebSocket.OPEN) return;
      if (typeof msg === 'string') this.refuse(ws, msg);
      else await this.receive(ws, msg);
      this.settle();
    } catch {
      // What was not saved was not told, so nobody else missed anything.
      console.error('GroupRoom: a message failed');
      ws.close(1011, 'Try again');
    }
  }

  override webSocketClose(ws: WebSocket): void {
    this.settle(ws);
  }

  override webSocketError(ws: WebSocket): void {
    this.settle(ws);
  }

  override async alarm(): Promise<void> {
    this.alarmAt = undefined;
    try {
      if (groupDueTimes(this.store, []).check <= Date.now()) await this.check();
      this.settle();
    } catch {
      // Not passed on: the runtime tries a failing alarm only a few times.
      console.error('GroupRoom: an alarm failed');
      this.setAlarm(Date.now() + ALARM_RETRY_MS);
    }
  }

  private async receive(ws: WebSocket, msg: GroupClientMsg): Promise<void> {
    if (msg.t === 'join') return this.join(ws, msg);
    const { device } = attached(ws);
    if (!device) return this.refuse(ws, 'not-a-player');
    switch (msg.t) {
      case 'challenge':
        return this.challenge(ws, device, msg);
      case 'answer':
        return this.answer(ws, device, msg);
      case 'withdraw':
        return this.withdraw(ws, device, msg.challenge);
    }
  }

  // -------------------------------------------------------------------------------------------
  // What is due
  // -------------------------------------------------------------------------------------------

  /**
   * After everything that happens: does what is due, tells the members what changed in the list
   * (`gone` is a socket that is closing), and sets the alarm for what comes next. In the group of an old
   * link everyone is turned away first, so nobody is told anything more. While a page is open this runs
   * at least every `SILENT_MS`, so that happens to one that nobody touches too.
   */
  private settle(gone?: WebSocket): void {
    if (this.isOld()) for (const ws of this.open(gone)) turnAway(ws);
    this.tidy(gone);
    this.tellMembers({ gone });
    const next = Math.min(...Object.values(groupDueTimes(this.store, this.heard(gone))));
    if (next !== this.alarmAt && next !== Infinity) this.setAlarm(next);
  }

  private setAlarm(at: number): void {
    this.alarmAt = at;
    // Not awaited: the runtime holds everything sent until the write is safe.
    void this.ctx.storage.setAlarm(at);
  }

  /** Everything whose time has come, but for the weekly check: that one waits for others (`alarm`). */
  private tidy(gone?: WebSocket): void {
    const { store } = this;
    const now = Date.now();
    const due = groupDueTimes(store, this.heard(gone));
    if (due.silent <= now)
      for (const ws of this.open(gone))
        if (this.heardFrom(ws) + SILENT_MS <= now) ws.close(1001, 'Silent');
    if (due.challenge <= now) {
      const challenges = store.read('challenges')!;
      const open = challenges.filter((c) => now < c.at + CHALLENGE_MS);
      store.write({ challenges: open });
      for (const c of challenges) if (!open.includes(c)) this.tellOver(c);
    }
    if (due.making <= now)
      for (const [id, game] of Object.entries(store.read('games')!))
        if (game.making && game.at + MAKING_MS <= now) this.undo(id);
    if (due.forget <= now) {
      const made = Object.entries(store.read('made')!);
      store.write({ made: Object.fromEntries(made.filter(([, at]) => now < at + REMEMBER_MS)) });
    }
  }

  private isCurrent(): boolean {
    return this.hash !== null && this.ctx.id.equals(this.env.GROUP.idFromName(this.hash));
  }

  /** The link was reset. No secret at all is a mistake in the setup, not a reset. */
  private isOld(): boolean {
    return this.hash !== null && !this.isCurrent();
  }

  /** Once a week: is this still the current group, and are its older games still played? */
  private async check(): Promise<void> {
    // First, so that what happens during the wait does not start it again.
    this.store.write({ checked: Date.now() });
    if (this.isOld()) return this.wipe();
    // With no secret nothing is deleted.
    if (this.isCurrent()) await this.dropEnded();
  }

  /**
   * A room says when its game is over, but not for ever: it gives up after 7 days, and says nothing
   * while the secret is another one. So the room of each game that old is asked. One that does not
   * answer is asked again at the next check.
   */
  private async dropEnded(): Promise<void> {
    const old = Object.entries(this.store.read('games') ?? {}).filter(
      ([, game]) => game.at + KEPT_MS <= Date.now(),
    );
    await Promise.all(
      old.map(async ([id, { seats }]) => {
        const played = await within(
          () => this.env.GAME.get(this.env.GAME.idFromString(id)).isPlayedBy(seats),
          ROOM_AWAY,
        );
        // `forget` reads what is saved by now.
        if (played === false) this.forget(id);
      }),
    );
  }

  /** The link was reset, and this is the group of the old one: nobody can come back to it. */
  private wipe(): void {
    this.alarmAt = undefined;
    this.store.clear();
    for (const ws of this.open()) turnAway(ws);
  }

  // -------------------------------------------------------------------------------------------
  // Members and who is online
  // -------------------------------------------------------------------------------------------

  private join(ws: WebSocket, { name, token }: Message<'join'>): void {
    const { store } = this;
    // On a socket that joined already it is the same device, whatever it forgot to send.
    const joined = joinMember(
      store.read('members') ?? [],
      name,
      token ?? attached(ws).device?.token,
      this.tokensInUse(),
    );
    if (!joined) return this.refuse(ws, 'limit');
    store.write({
      members: joined.members,
      // From the first member on there is something that must not be kept for ever.
      checked: store.read('checked') ?? Date.now(),
    });
    const device = { name: joined.name, token: joined.token };
    attach(ws, { at: Date.now(), device });
    this.tellMembers({ except: ws });
    const game = this.gameOf(device);
    send(ws, {
      t: 'welcome',
      token: device.token,
      me: device.name,
      members: this.members(),
      ...(game === undefined ? {} : { game }),
    } satisfies GroupServerMsg);
    for (const c of store.read('challenges') ?? [])
      if (c.from === device.name || c.to === device.name) send(ws, challengedMsg(c));
  }

  /** Those that hold a seat, may be given one, or are connected. */
  private tokensInUse(): Set<string> {
    const games = Object.values(this.store.read('games') ?? {});
    return new Set([
      ...games.flatMap((g) => SEATS.map((seat) => g.seats[seat].token)),
      ...(this.store.read('challenges') ?? []).map((c) => c.token),
      ...this.devices().map(([, device]) => device.token),
    ]);
  }

  /** The unfinished game this device has a seat in, once it is made. */
  private gameOf({ token }: Device): string | undefined {
    return Object.entries(this.store.read('games') ?? {}).find(
      ([, g]) => !g.making && SEATS.some((seat) => g.seats[seat].token === token),
    )?.[0];
  }

  private isPlaying(name: string, butIn?: string): boolean {
    return Object.entries(this.store.read('games') ?? {}).some(
      ([id, g]) => id !== butIn && SEATS.some((seat) => g.seats[seat].name === name),
    );
  }

  private members(gone?: WebSocket): Member[] {
    const online = new Set(this.devices(gone).map(([, device]) => device.name));
    return (this.store.read('members') ?? []).map(({ name }) => ({
      name,
      online: online.has(name),
      playing: this.isPlaying(name),
    }));
  }

  /** Sends the list to everyone, if it is not the one last sent; `except` is about to get its own. */
  private tellMembers({ gone, except }: { gone?: WebSocket; except?: WebSocket }): void {
    const members = this.members(gone);
    const text = JSON.stringify(members);
    if (text === JSON.stringify(this.store.read('shown') ?? [])) return;
    this.store.write({ shown: members });
    const msg = JSON.stringify({ t: 'members', members } satisfies GroupServerMsg);
    for (const [ws] of this.devices(gone)) if (ws !== except) sendText(ws, msg);
  }

  // -------------------------------------------------------------------------------------------
  // Sockets
  // -------------------------------------------------------------------------------------------

  private open(gone?: WebSocket): WebSocket[] {
    return this.ctx.getWebSockets().filter((ws) => ws !== gone && ws.readyState === WebSocket.OPEN);
  }

  /** The last message, or the last ping, which the runtime answered without waking anyone. */
  private heardFrom(ws: WebSocket): number {
    return Math.max(
      attached(ws).at,
      this.ctx.getWebSocketAutoResponseTimestamp(ws)?.getTime() ?? 0,
    );
  }

  private heard(gone?: WebSocket): number[] {
    return this.open(gone).map((ws) => this.heardFrom(ws));
  }

  /** The sockets someone joined on. The silent ones are not among them: `tidy` closed those. */
  private devices(gone?: WebSocket): [WebSocket, Device][] {
    return this.open(gone).flatMap((ws) => {
      const { device } = attached(ws);
      return device ? [[ws, device]] : [];
    });
  }

  private refuse(ws: WebSocket, code: RefusalCode): void {
    send(ws, refusal(code));
  }

  /** To every device of these members. */
  private tell(names: readonly string[], msg: (device: Device) => GroupServerMsg): void {
    for (const [ws, device] of this.devices())
      if (names.includes(device.name)) send(ws, msg(device));
  }

  private tellOver({ id, from, to }: Pick<Challenge, 'id' | 'from' | 'to'>): void {
    this.tell([from, to], () => ({ t: 'answered', challenge: id, accept: false }));
  }

  // -------------------------------------------------------------------------------------------
  // Challenges
  // -------------------------------------------------------------------------------------------

  private async challenge(
    ws: WebSocket,
    me: Device,
    { to, format }: Message<'challenge'>,
  ): Promise<void> {
    const them = this.members().find(
      (m) => m.name === findMember(this.store.read('members')!, to)?.name,
    );
    if (!them?.online || them.playing || them.name === me.name || this.isPlaying(me.name))
      return this.refuse(ws, 'busy');
    const challenges = this.store.read('challenges') ?? [];
    const theirs = challenges.find((c) => c.from === them.name && c.to === me.name);
    // They want the same game, so there is nothing left to ask. In another format they do not agree.
    if (theirs)
      return theirs.format === format ? this.accept(ws, me, theirs) : this.refuse(ws, 'busy');
    const before = challenges.find((c) => c.from === me.name && c.to === them.name);
    const now: Challenge = {
      id: randomHex(),
      from: me.name,
      to: them.name,
      format,
      token: me.token,
      at: Date.now(),
    };
    this.store.write({ challenges: [...challenges.filter((c) => c !== before), now] });
    if (before) this.tellOver(before);
    this.tell([now.from, now.to], () => challengedMsg(now));
  }

  private async answer(
    ws: WebSocket,
    me: Device,
    { challenge: id, accept }: Message<'answer'>,
  ): Promise<void> {
    const c = this.store.read('challenges')?.find((x) => x.id === id);
    if (!c) return this.tellHowItEnded(ws, me, id);
    if (c.to !== me.name) return this.refuse(ws, 'not-your-decision');
    if (accept) return this.accept(ws, me, c);
    this.end(c);
  }

  private withdraw(ws: WebSocket, me: Device, id: string): void {
    const c = this.store.read('challenges')?.find((x) => x.id === id);
    if (!c) return this.tellHowItEnded(ws, me, id);
    if (c.from !== me.name) return this.refuse(ws, 'not-your-decision');
    this.end(c);
  }

  private end(c: Challenge): void {
    this.store.write({
      challenges: this.store.read('challenges')!.filter((x) => x.id !== c.id),
    });
    this.tellOver(c);
  }

  /** To a device that spoke of a challenge that is not open (any more). */
  private tellHowItEnded(ws: WebSocket, me: Device, id: string): void {
    const [game, g] =
      Object.entries(this.store.read('games') ?? {}).find(([, x]) => x.challenge === id) ?? [];
    // Accepted, and the game is being made: everyone concerned is about to hear.
    if (g?.making) return;
    send(ws, g ? acceptedMsg(id, game!, g, me) : { t: 'answered', challenge: id, accept: false });
  }

  /**
   * `me` accepts. The challenger may have dropped out just now: the game waits for them, and
   * `welcome` leads them to it.
   */
  private async accept(ws: WebSocket, me: Device, c: Challenge): Promise<void> {
    if (!this.isCurrent()) return this.refuse(ws, 'bad-link');
    // One of them is in a game that is being made. If it is, this challenge ends with it.
    if (this.isPlaying(c.from) || this.isPlaying(c.to)) return this.refuse(ws, 'busy');
    const init: RoomInit = {
      seats: { p1: { token: c.token, name: c.from }, p2: { token: me.token, name: me.name } },
      group: this.hash!,
      format: c.format,
    };
    await this.make(this.env.GAME.newUniqueId().toString(), init, c.id);
  }

  // -------------------------------------------------------------------------------------------
  // Games
  // -------------------------------------------------------------------------------------------

  /** Over RPC, from the room of a finished game (group-link.ts). */
  async newGame({ from, game, init }: NewGame): Promise<NewGameAnswer> {
    this.forget(from);
    if (this.store.read('made')?.[game] === undefined) {
      const members = this.store.read('members') ?? [];
      const known = SEATS.every((seat) => {
        const { name, token } = init.seats[seat];
        return members.some((m) => m.name === name && m.tokens.includes(token));
      });
      if (!known || !this.isCurrent()) return { ok: false, code: 'bad-link' };
      if (SEATS.some((seat) => this.isPlaying(init.seats[seat].name, game)))
        return { ok: false, code: 'busy' };
      // The room asks again later, under the same id. Until then its players are free.
      if (!(await this.make(game, init))) throw new Error('The game was not made');
    }
    return { ok: true };
  }

  /** Over RPC, from the room (group-link.ts). */
  async gameDone({ game }: GameDone): Promise<void> {
    this.forget(game);
  }

  /** Nobody is playing in this game any more. */
  private forget(id: string): void {
    const { [id]: game, ...games } = this.store.read('games') ?? {};
    if (game) this.store.write({ games });
    this.settle();
  }

  private make(id: string, init: RoomInit, challenge?: string): Promise<boolean> {
    const before = this.making.get(id);
    if (before) return before;
    const made = this.makeRoom(id, init, challenge).finally(() => this.making.delete(id));
    this.making.set(id, made);
    return made;
  }

  /**
   * Makes the game's room, and says whether it is there. Other messages are handled while this waits
   * for the room, so both players are saved as playing first, and what is saved is read again after.
   */
  private async makeRoom(id: string, init: RoomInit, challenge?: string): Promise<boolean> {
    const { store } = this;
    const game: Game = {
      seats: init.seats,
      at: Date.now(),
      ...(challenge === undefined ? {} : { challenge }),
    };
    store.write({
      games: { ...store.read('games'), [id]: { ...game, making: true } },
      challenges: (store.read('challenges') ?? []).filter((c) => c.id !== challenge),
    });
    this.settle();
    const status = await within(async () => {
      const room = this.env.GAME.get(this.env.GAME.idFromString(id));
      const body = JSON.stringify(init);
      return (await room.fetch('https://game/init', { method: 'POST', body })).status;
    }, ROOM_AWAY);
    // 409: it was made before, and only the answer was lost.
    const ok = status === 204 || status === 409;
    const games = store.read('games') ?? {};
    if (!ok) {
      if (games[id]) this.undo(id);
    } else {
      const names = SEATS.map((seat) => init.seats[seat].name);
      const challenges = store.read('challenges') ?? [];
      const others = challenges.filter((c) => names.includes(c.from) || names.includes(c.to));
      store.write({
        // Not there any more: it was given up, or is over already.
        ...(games[id]
          ? {
              games: { ...games, [id]: game },
              challenges: challenges.filter((c) => !others.includes(c)),
            }
          : {}),
        ...(challenge === undefined ? { made: { ...store.read('made'), [id]: Date.now() } } : {}),
      });
      if (games[id]) {
        if (challenge !== undefined)
          this.tell(names, (device) => acceptedMsg(challenge, id, game, device));
        for (const c of others) this.tellOver(c);
      }
    }
    this.settle();
    return ok;
  }

  /**
   * A game that was not made: its players are free again. Those who agreed to it by a challenge are
   * told. A rematch's room asks again by itself.
   */
  private undo(id: string): void {
    const { [id]: game, ...games } = this.store.read('games')!;
    this.store.write({ games });
    if (game?.challenge === undefined) return;
    const { p1, p2 } = game.seats;
    this.tellOver({ id: game.challenge, from: p1.name, to: p2.name });
    this.tell([p1.name, p2.name], () => refusal('limit'));
  }
}

const challengedMsg = ({ id, from, to, format }: Challenge): GroupServerMsg => ({
  t: 'challenged',
  challenge: id,
  from,
  to,
  format,
});

/** A challenge became a game. Its room lets in only the two devices that hold a seat. */
const acceptedMsg = (
  challenge: string,
  id: string,
  { seats }: Game,
  { token }: Device,
): GroupServerMsg => ({
  t: 'answered',
  challenge,
  accept: true,
  ...(SEATS.some((seat) => seats[seat].token === token) ? { game: id } : {}),
});

const attach = (ws: WebSocket, a: Attached): void => ws.serializeAttachment(a);
const attached = (ws: WebSocket): Attached =>
  (ws.deserializeAttachment() as Attached | null) ?? { at: 0 };
