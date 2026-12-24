/**
 * Friend play's messages, both ways, as JSON over the two WebSockets (the group room and the game
 * room). Types only: the app imports this file with `import type`, so nothing here may be a value.
 *
 * On both sockets a client sends the bare text `ping` every 25 seconds, and the runtime answers `pong`
 * without waking the room. A socket that is silent for 75 seconds counts as gone and is closed (a
 * sleeping iPad never closes its own); the client then opens a new one. In a game room that is noticed
 * at once only while a game is on.
 */
import type {
  Action,
  CardId,
  DeckSpec,
  GameEvent,
  GameResult,
  PlayerId,
  ProjectedView,
  SearchView,
} from '@optcg/engine';
import type { Move, SessionRecord } from '../../app/src/session/index.ts';

/**
 * What a build was made from: the engine's version, `dataVersion()` (scripts/data-version.ts), and the
 * number of this message format (protocol-number.ts), which every change here raises.
 */
export interface BuildStamp {
  engine: string;
  data: string;
  protocol: number;
}

export type ChallengeFormat = 'standard' | 'extra' | 'sealed';

/** One person in the group, as everyone in it sees them. */
export interface Member {
  name: string;
  online: boolean;
  playing: boolean;
}

/**
 * Why the server said no. `busy`: the challenged member is offline, playing or not in the group, or
 * the sender is playing. `limit`: the group is full, or a game could not be made just now (then it
 * follows `answered` with `accept: false`). `bad-link`, from a game room: the game belongs to an old
 * link. That is its answer to every message.
 */
export type RefusalCode =
  | 'bad-link'
  | 'bad-name'
  | 'not-a-player'
  | 'not-your-decision'
  | 'stale'
  | 'illegal'
  | 'bad-deck'
  | 'busy'
  | 'update-required'
  | 'limit'
  | 'not-yet'
  | 'no-rewind'
  | 'over';

export interface Refused {
  t: 'refused';
  code: RefusalCode;
  message: string;
}

/**
 * To `/group?k=<secret>`. A wrong secret still gets a socket, which says `refused` `bad-link` and
 * closes: a browser cannot read why a WebSocket failed to open.
 */
export type GroupClientMsg =
  /**
   * First of all; nothing else is taken before it. `name`: 1 to 20 characters after trimming. A name
   * the group has already, in any casing, is that member on one more device. `token`: what the last
   * `welcome` gave this device, or it is taken for a new one.
   */
  | { t: 'join'; name: string; token?: string }
  /**
   * Replaces this member's open challenge to the same person. If that person has challenged this one
   * to the same format, it accepts theirs; to another format, it is `busy` and theirs stays open.
   */
  | { t: 'challenge'; to: string; format: ChallengeFormat }
  /** Only by the challenged member. The device that accepts is the one that plays. */
  | { t: 'answer'; challenge: string; accept: boolean }
  /** Only by the challenger, from any device. */
  | { t: 'withdraw'; challenge: string };

export type GroupServerMsg =
  /**
   * `me`: the name as the group has it, which may differ in casing. `token`: to be kept, and sent with
   * the next `join`. `game`: the unfinished game this device has a seat in. Then comes a `challenged`
   * for each challenge still open to or from this member.
   */
  | { t: 'welcome'; token: string; me: string; members: Member[]; game?: string }
  /** Everyone in the group, whenever something about them changed. */
  | { t: 'members'; members: Member[] }
  /** To every device of both: `from` is the reader's own name for the challenge they made. */
  | { t: 'challenged'; challenge: string; from: string; to: string; format: ChallengeFormat }
  /**
   * The end of a challenge, to every device of both. `accept: false`: declined, withdrawn, replaced,
   * expired after 2 minutes, or one of the two is now in another game. `game`: only to the two devices
   * that hold a seat in it, the one that challenged and the one that accepted. It can come twice, or
   * name a challenge the client does not know (any more): then there is nothing to do, but for `game`.
   * A device that came back while the room was being made got a `welcome` without the game, and hears
   * of it here alone.
   */
  | { t: 'answered'; challenge: string; accept: boolean; game?: string }
  | Refused;

/**
 * Everything one seat is shown: only that seat's projections from the server's `GameSession`
 * (snapshot.ts). Never the game state, which holds the other player's hidden cards.
 */
export interface SeatSnapshot {
  view: ProjectedView;
  search: SearchView;
  actionCount: number;
  decider: PlayerId | null;
  log: { moves: Move[]; events: GameEvent[][]; start: GameEvent[] };
  /** Board slot of each Character, for both sides. */
  slots: Record<PlayerId, number[]>;
  rewound: boolean;
  names: Record<PlayerId, string>;
  turns: { turn: number; player: PlayerId }[];
}

export type GameClientMsg =
  | { t: 'hello'; token: string; stamp: BuildStamp }
  | { t: 'deck'; deck: DeckSpec; pool?: CardId[] }
  /**
   * `at`: the action count the client acted on. The actions of one move share an `intentId` (1 to 40
   * letters, digits, `-` or `_`), each sent with the count of the state that answered the last. To
   * send an unanswered act again, repeat it exactly, `at` included: that is how the server knows
   * it. An act already applied is answered with a fresh `state`; one that a rewind undid is
   * `stale`, so making that move again takes a new `intentId`.
   */
  | { t: 'act'; action: Action; intentId: string; at: number }
  /** Back to the asker's own last decision. The other seat answers; any move meanwhile cancels it. */
  | { t: 'rewind-ask' }
  | { t: 'rewind-answer'; accept: boolean }
  /**
   * Before the start: cancel the game, at any time. After it: only after waiting 3 minutes. `unstarted`:
   * only the first is meant, so once there is a game it does nothing and gets no answer. A client that
   * sends it again after a lost connection cannot know that the game has not begun meanwhile.
   */
  | { t: 'end'; unstarted?: true }
  /**
   * After `over`. The new game is made once both seats asked. `busy`: the other player has left the
   * result screen, before this or while the ask was open; or the group says one of them is playing.
   */
  | { t: 'rematch' }
  /**
   * This seat has the record, and its player has left the result screen: not to be sent before that.
   * It withdraws their `rematch`, if the new game is not being made yet; asking again takes it back.
   * After both seats said so the room is deleted.
   */
  | { t: 'saved' };

export type GameServerMsg =
  | { t: 'state'; seat: PlayerId; snapshot: SeatSnapshot }
  /**
   * To the seat that is not deciding: the decider is away, or has not acted for 10 seconds. It holds
   * until a `state` with another `actionCount`, or `over`. `since` is when this seat's wait began:
   * with the decision, or when the seat last came back from having no connection, if that was later.
   * `now` is when this was sent. Both are the server's clock: `end` is allowed 3 minutes after `since`.
   */
  | { t: 'waiting'; for: string; connected: boolean; since: number; now: number }
  /**
   * A request to go back is open: to both seats, so the asker knows it by this and not by having asked.
   * The other seat answers it. Repeated to either seat that comes back or asks meanwhile.
   */
  | { t: 'rewind-asked'; by: string }
  /** To both seats. After `accept: true` comes the new `state`. */
  | { t: 'rewind-answered'; accept: boolean }
  /** The game was ended before it started: there is no record, and the room is gone. */
  | { t: 'cancelled' }
  /**
   * The full record: sent only once the game is over, and again to a seat that comes back. With
   * `ended` and `updated` nobody won: the result is a draw in form only, and the game is unfinished.
   */
  | { t: 'over'; result: GameResult; reason: 'rules' | 'ended' | 'updated'; record: SessionRecord }
  | { t: 'rematch-ready'; game: string }
  | Refused;
