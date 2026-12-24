/**
 * The group on this device, while a friends page is open: joining it, who is there, the challenges to
 * and from this player, and the game they can go back to. `FriendsRoute` shows it.
 */
import type {
  ChallengeFormat,
  GroupClientMsg,
  GroupServerMsg,
  Member,
} from '../../../server/src/protocol.ts';
import { GroupSocket } from './group-socket.ts';
import { groupNow, keepGroup, type AgreedGame } from './membership.ts';

/** A lost connection that is not back by now is worth more than a line above the list. */
const AWAY_MS = 15_000;
/** Older ones make room. */
const MAX_NOTICES = 3;
/** As the server counts them (server/src/members.ts). */
const MAX_NAME = 20;

export const FORMATS: Record<ChallengeFormat, string> = {
  standard: 'Standard',
  extra: 'Extra Regulation',
  sealed: 'Sealed',
};
/** Another device of this player has the seat. */
export const ELSEWHERE = "You're playing this game on your other device.";

/** "a Standard game", "an Extra Regulation game". */
export const aGame = (format: ChallengeFormat): string =>
  `${format === 'extra' ? 'an' : 'a'} ${FORMATS[format]} game`;

/** It started here, and this device was not shown how it ended. One called off never started. */
const isUnseen = (game: AgreedGame): boolean => !!game.started && !game.seenEnd;

export interface Challenge {
  id: string;
  /** The other player. */
  who: string;
  format: ChallengeFormat;
  /** This player made it. */
  mine: boolean;
  /** What this player answered, or that they took it back: the server has not said so yet. */
  sent: 'accept' | 'end' | null;
}

/** What the page is about: a name to give, the group itself, or why there is none. */
export type Stage = 'name' | 'joining' | 'in' | 'unavailable' | 'bad-link' | 'update';

export class Lobby {
  /** This player, as the group has them. Null before the first `welcome`. */
  me: string | null = null;
  nameError: string | null = null;
  /** The name last given on this page: it is asked again when the server refuses it. */
  typed: string | null = null;
  challenges: readonly Challenge[] = [];
  /** What came of things, oldest first. */
  notices: readonly string[] = [];
  version = 0;

  /** The unfinished game this device has a seat in, as the group says. */
  private seatedIn: string | null = null;
  private readonly socket = new GroupSocket();
  private readonly listeners = new Set<() => void>();
  private members: readonly Member[] = [];
  /** The name was refused, or there is none yet. */
  private asking: boolean;
  /** Sent and not answered: who was challenged, in order. */
  private asked: readonly { to: string; format: ChallengeFormat }[] = [];
  /** The last challenge to this player. */
  private latest: string | null = null;
  private away = false;
  private awayTimer: ReturnType<typeof setTimeout> | undefined;

  constructor(
    private readonly url: string,
    private readonly secret: string,
    /** A game this device plays in has begun. */
    private readonly onGame: (id: string) => void,
    notice?: string | null,
  ) {
    this.asking = groupNow()?.name === undefined;
    if (notice) this.notices = [notice];
    this.socket.on({
      greeted: () => this.setAway(false),
      message: (msg) => {
        this.receive(msg);
        this.changed();
      },
      status: () => {
        this.onStatus();
        this.changed();
      },
    });
  }

  /** Connects, if there is a name to join with. After `close` too. */
  open(): void {
    const group = groupNow();
    if (this.asking || group?.secret !== this.secret || !group.name) return;
    this.socket.connect(this.url, this.secret, group.name, group.token);
  }
  close(): void {
    this.setAway(false);
    this.socket.close();
  }

  subscribe = (fn: () => void): (() => void) => {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  };
  getVersion = (): number => this.version;
  private changed(): void {
    this.version++;
    for (const fn of this.listeners) fn();
  }

  // -------------------------------------------------------------------------------------------
  // What the page shows
  // -------------------------------------------------------------------------------------------

  get stage(): Stage {
    if (this.asking) return 'name';
    const { status, refused } = this.socket;
    if (status === 'stopped') return refused?.code === 'update-required' ? 'update' : 'bad-link';
    if (this.away) return 'unavailable';
    return this.me === null ? 'joining' : 'in';
  }
  /** What is shown is how things are now, and what is pressed arrives. */
  get live(): boolean {
    return this.socket.greeted;
  }
  /** Those online first. */
  get others(): Member[] {
    return this.members
      .filter((m) => m.name !== this.me)
      .sort((a, b) => Number(b.online) - Number(a.online) || a.name.localeCompare(b.name));
  }
  /** The last challenge that came, while it is open: for those who hear the page. */
  get spoken(): string | null {
    const c = this.challenges.find((x) => x.id === this.latest);
    return c ? `${c.who} challenges you to ${aGame(c.format)}.` : null;
  }
  /** In a game, on this device or another. */
  get playing(): boolean {
    return this.members.some((m) => m.name === this.me && m.playing);
  }
  /** The unfinished game this device has a seat in. */
  get game(): AgreedGame | null {
    const game = groupNow()?.game;
    return game && game.id === this.seatedIn ? game : null;
  }
  /** One that ended while this device was away: it can still be shown how, and save the game. */
  get ended(): AgreedGame | null {
    const game = groupNow()?.game;
    return this.me !== null && game && game.id !== this.seatedIn && isUnseen(game) ? game : null;
  }
  canChallenge({ name, online, playing }: Member): boolean {
    return (
      this.live &&
      online &&
      !playing &&
      !this.playing &&
      !this.asked.some((a) => a.to === name) &&
      !this.challenges.some((c) => c.who === name)
    );
  }

  // -------------------------------------------------------------------------------------------
  // What comes in
  // -------------------------------------------------------------------------------------------

  private onStatus(): void {
    const { status, refused } = this.socket;
    if (status === 'lost') {
      // What was sent may not have arrived. What is open is told again.
      this.asked = [];
      this.challenges = this.challenges.map((c) => ({ ...c, sent: null }));
      if (this.me === null) this.setAway(true);
      else
        this.awayTimer ??= setTimeout(() => {
          this.setAway(true);
          this.changed();
        }, AWAY_MS);
    }
    if (status !== 'stopped') return;
    this.setAway(false);
    if (refused?.code === 'bad-link') keepGroup(this.secret, { token: undefined });
    else if (refused?.code === 'bad-name' || refused?.code === 'limit') {
      this.asking = true;
      this.nameError = refused.code === 'limit' ? 'This group is full.' : refused.message;
    }
  }
  private setAway(away: boolean): void {
    clearTimeout(this.awayTimer);
    this.awayTimer = undefined;
    this.away = away;
  }

  private receive(msg: GroupServerMsg): void {
    switch (msg.t) {
      case 'welcome': {
        this.me = msg.me;
        this.members = msg.members;
        this.challenges = [];
        const kept = groupNow()?.game;
        this.seatedIn = msg.game ?? null;
        const game =
          msg.game === undefined
            ? kept && isUnseen(kept)
              ? kept
              : undefined
            : kept?.id === msg.game
              ? kept
              : { id: msg.game };
        keepGroup(this.secret, { token: msg.token, name: msg.me, game });
        this.socket.joinedAs(msg.me, msg.token);
        this.onMembers();
        break;
      }
      case 'members':
        this.members = msg.members;
        if (!this.playing) {
          this.seatedIn = null;
          const kept = groupNow()?.game;
          if (kept && !isUnseen(kept)) keepGroup(this.secret, { game: undefined });
        }
        this.onMembers();
        break;
      case 'challenged':
        this.onChallenged(msg);
        break;
      case 'answered':
        this.onAnswered(msg);
        break;
      case 'refused':
        if (msg.code === 'busy') this.onBusy();
        else {
          this.challenges = this.challenges.map((c) => ({ ...c, sent: null }));
          // A game was not made. All that was asked while the server tried is answered by now.
          if (msg.code === 'limit') this.asked = [];
          // The whole of it: `limit` comes after the challenge itself was called off.
          this.notices = [msg.message];
        }
        break;
    }
  }

  /** What was said about a game elsewhere goes with the game. */
  private onMembers(): void {
    if (!this.playing) this.notices = this.notices.filter((n) => n !== ELSEWHERE);
  }

  private onChallenged(msg: Extract<GroupServerMsg, { t: 'challenged' }>): void {
    const mine = msg.from === this.me;
    const who = mine ? msg.to : msg.from;
    if (mine) this.answeredBy(who);
    if (this.challenges.some((c) => c.id === msg.challenge)) return;
    const { challenge: id, format } = msg;
    this.challenges = [...this.challenges, { id, who, format, mine, sent: null }];
    if (!mine) this.latest = id;
  }

  private onAnswered(msg: Extract<GroupServerMsg, { t: 'answered' }>): void {
    const c = this.challenges.find((x) => x.id === msg.challenge);
    if (!c) {
      // This device came back while the room was being made: `welcome` could not name the game, and does
      // not tell the challenge again. The way back to it is shown; the player may be doing something else.
      if (msg.game !== undefined) {
        this.seatedIn = msg.game;
        if (groupNow()?.game?.id !== msg.game) keepGroup(this.secret, { game: { id: msg.game } });
      }
      return;
    }
    this.challenges = this.challenges.filter((x) => x !== c);
    // One that crossed it was taken for a yes to this one, and ends with it.
    this.answeredBy(c.who);
    if (msg.game !== undefined) {
      this.seatedIn = msg.game;
      keepGroup(this.secret, { game: { id: msg.game, format: c.format, rival: c.who } });
      this.onGame(msg.game);
    } else if (msg.accept) this.say(ELSEWHERE);
    else if (c.sent === 'end') return;
    else if (c.mine) this.say(`${c.who} can't play right now.`);
    else this.say(`${c.who}'s challenge isn't open anymore.`);
  }

  /** About the oldest challenge that was not answered, or an answer to one that came too late. */
  private onBusy(): void {
    // One that crossed theirs in the same format was a yes: that game is being made, unless no other
    // question is left that this can be about.
    const agreed = ({ to, format }: { to: string; format: ChallengeFormat }) =>
      this.challenges.some((c) => c.who === to && !c.mine && c.format === format);
    const who = (this.asked.find((a) => !agreed(a)) ?? this.asked[0])?.to;
    if (who !== undefined) this.answeredBy(who);
    if (who === undefined) {
      this.challenges = this.challenges.map((c) => ({ ...c, sent: null }));
      this.say("They can't play right now.");
    } else if (this.challenges.some((c) => c.who === who && !c.mine))
      this.say(`${who} challenged you too, to another format.`);
    else this.say(`${who} can't play right now.`);
  }

  private answeredBy(name: string): void {
    this.asked = this.asked.filter((a) => a.to !== name);
  }

  private say(text: string): void {
    this.notices = [...this.notices.filter((n) => n !== text), text].slice(-MAX_NOTICES);
  }

  // -------------------------------------------------------------------------------------------
  // What this player does
  // -------------------------------------------------------------------------------------------

  join(typed: string): void {
    const name = typed.trim();
    this.typed = typed;
    if (name === '' || [...name].length > MAX_NAME) this.nameError = 'Use 1 to 20 characters.';
    else {
      this.nameError = null;
      this.asking = false;
      this.socket.connect(this.url, this.secret, name, groupNow()?.token);
    }
    this.changed();
  }

  challenge(to: string, format: ChallengeFormat): void {
    if (this.send({ t: 'challenge', to, format })) this.asked = [...this.asked, { to, format }];
    this.changed();
  }
  answer(id: string, accept: boolean): void {
    this.settle(id, accept ? 'accept' : 'end', { t: 'answer', challenge: id, accept });
  }
  cancel(id: string): void {
    this.settle(id, 'end', { t: 'withdraw', challenge: id });
  }
  private settle(id: string, sent: 'accept' | 'end', msg: GroupClientMsg): void {
    if (!this.challenges.some((c) => c.id === id && !c.sent) || !this.send(msg)) return;
    this.challenges = this.challenges.map((c) => (c.id === id ? { ...c, sent } : c));
    this.changed();
  }
  /** What was said before is answered by what the player does now. */
  private send(msg: GroupClientMsg): boolean {
    if (!this.live || !this.socket.send(msg)) return false;
    this.notices = [];
    return true;
  }
}
