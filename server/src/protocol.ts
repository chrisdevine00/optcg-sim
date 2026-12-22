/**
 * Friend play's messages, both ways, as JSON over the two WebSockets (the group room and the game
 * room). Types only: the app imports this file with `import type`, so nothing here may be a value.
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

/** What a build was made from: the engine's version and `dataVersion()` (scripts/data-version.ts). */
export interface BuildStamp {
  engine: string;
  data: string;
}

export type ChallengeFormat = 'standard' | 'extra' | 'sealed';

/** One person in the group, as everyone in it sees them. */
export interface Member {
  name: string;
  online: boolean;
  playing: boolean;
}

/** Why the server said no. `busy`: the challenged member is offline or playing. */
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

export type GroupClientMsg =
  | { t: 'join'; name: string; token?: string }
  | { t: 'challenge'; to: string; format: ChallengeFormat }
  | { t: 'answer'; challenge: string; accept: boolean }
  | { t: 'withdraw'; challenge: string };

export type GroupServerMsg =
  | { t: 'welcome'; token: string; me: string; members: Member[] }
  | { t: 'members'; members: Member[] }
  | { t: 'challenged'; challenge: string; from: string; format: ChallengeFormat }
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
  /** Before the start: cancel the game, at any time. After it: only after waiting 3 minutes. */
  | { t: 'end' }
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
  /** To the seat that must answer. Also repeated to either seat that comes back or asks meanwhile. */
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
