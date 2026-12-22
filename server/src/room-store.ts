/**
 * What a game room saves, over the synchronous key-value storage. Everything the room needs after a
 * sleep is here: whose decision it is and since when, a rewind that was asked, how the game ended,
 * who saved it, a rematch on its way, and what the group has still to be told.
 */
import type { Action, CardId, DeckSpec, GameResult, GameSetup, PlayerId } from '@optcg/engine';
import type { GameSession, SessionRecord } from '../../app/src/session/index.ts';
import type { GameDone } from './group-link.ts';
import type { ChallengeFormat, GameServerMsg } from './protocol.ts';

export interface SeatDeck {
  deck: DeckSpec;
  /** Sealed: the cards opened. */
  pool?: CardId[];
}

/** What `GroupRoom` posts to `/init`: when a challenge is accepted, and for a rematch. */
export interface RoomInit {
  seats: Record<PlayerId, { token: string; name: string }>;
  /** The group's hash. */
  group: string;
  format: ChallengeFormat;
  /** A rematch: the game starts at once with these. */
  decks?: Record<PlayerId, SeatDeck>;
}

/**
 * An applied act: a resend repeats all of it. The actions of one move share the id, so the id alone would
 * take the second of them for a resend. A rewind moves those at or after the point it goes back to
 * to `undone`, since `at` counts from there again.
 */
export interface AppliedIntent {
  id: string;
  at: number;
  /** As the client sent it: something else under the same id and `at` is not a resend. */
  action: Action;
}

/** Whose decision it is and since when, by the server's clock. Only while a game runs. */
export interface Clock {
  decider: PlayerId;
  since: number;
  /** Whether the decider was connected, as last told to the other seat. Absent: not told yet. */
  told?: boolean;
}

export interface Over {
  result: GameResult;
  reason: Extract<GameServerMsg, { t: 'over' }>['reason'];
  at: number;
}

export interface Rematch {
  asked: Partial<Record<PlayerId, true>>;
  /** When the last player asked, or when it was ready. */
  at: number;
  /** The new game's id, made when both had asked. */
  game?: string;
  /** The group made it. */
  ready?: true;
}

/** The storage keys. `decks` exists only until the game starts. */
export interface Stored extends Omit<RoomInit, 'decks'> {
  createdAt: number;
  /** When a player last connected or sent anything. */
  seen: number;
  /**
   * When each seat last came back from having no connection. Kept after it leaves, and through a
   * sleep: a room that wakes with the socket still there has not lost its player.
   */
  here: Partial<Record<PlayerId, number>>;
  decks: Partial<Record<PlayerId, DeckSpec>>;
  /** Sealed: kept for a rematch. */
  pools: Partial<Record<PlayerId, CardId[]>>;
  // From the start of the game.
  setup: Omit<GameSetup, 'cards'>;
  /** The engine, cards and scripts the game was started under. */
  versions: SessionRecord['versions'];
  actions: readonly Action[];
  /** Indexes in `actions` that were automatic answers. */
  auto: readonly number[];
  rewinds: SessionRecord['rewinds'];
  intents: Record<PlayerId, AppliedIntent[]>;
  /** The ids of acts that rewinds undid: sent again, they are stale. */
  undone: Record<PlayerId, string[]>;
  clock: Clock;
  /** The seat whose rewind the other has not answered. */
  ask: PlayerId;
  // From the end of it.
  over: Over;
  final: SessionRecord['final'];
  saved: Partial<Record<PlayerId, true>>;
  rematch: Rematch;
  // What the group has still to be told, and when to try next. The notice outlives the game.
  notice: { how: GameDone['how']; at: number };
  retry: { tries: number; at: number };
}

export const HUMANS = { p1: 'human', p2: 'human' } as const;
/** One key per turn: together they could pass the 2 MB a value may have. */
const SNAPSHOT = 'snapshot:';

export class RoomStore {
  constructor(private readonly storage: DurableObjectStorage) {}

  read<K extends keyof Stored>(key: K): Stored[K] | undefined {
    return this.storage.kv.get<Stored[K]>(key);
  }

  /** Every change together, or none. */
  write(values: Partial<Stored>, remove: readonly (keyof Stored)[] = []): void {
    this.storage.transactionSync(() => {
      for (const [key, value] of Object.entries(values)) this.storage.kv.put(key, value);
      for (const key of remove) this.storage.kv.delete(key);
    });
  }

  /** `write`, and what only the session's own record holds of a finished game, if there is one. */
  writeOver(values: Partial<Stored>, remove: readonly (keyof Stored)[], s?: GameSession): void {
    if (!s) return this.write(values, remove);
    const { snapshots, final } = s.exportRecord();
    this.storage.transactionSync(() => {
      this.write({ ...values, final }, remove);
      snapshots.forEach((snapshot, i) =>
        this.storage.kv.put(SNAPSHOT + String(i).padStart(5, '0'), snapshot),
      );
    });
  }

  /**
   * The game's record as saved, without playing it: the same after any later build. The turn
   * snapshots and the final position are in it once the game ended under its own build.
   */
  record(): SessionRecord {
    const final = this.read('final');
    return {
      versions: this.read('versions')!,
      start: { setup: this.read('setup')! },
      actions: [...this.read('actions')!],
      snapshots: [
        ...this.storage.kv.list<SessionRecord['snapshots'][number]>({ prefix: SNAPSHOT }),
      ].map(([, snapshot]) => snapshot),
      ...(final ? { final } : {}),
      seats: HUMANS,
      rewinds: this.read('rewinds')!,
      auto: [...this.read('auto')!],
    };
  }

  /** Delete everything but `keep`, together with writing it: all of it happens, or none. */
  clearTo(keep: Partial<Stored>): void {
    this.storage.transactionSync(() => {
      for (const key of [...this.storage.kv.list()].map(([k]) => k)) this.storage.kv.delete(key);
      this.write(keep);
    });
  }

  /** Delete everything, the alarm too: nothing is left to do or say. */
  clear(): void {
    // Not awaited: storage does it now, and nothing is sent until it is safe.
    void this.storage.deleteAlarm();
    void this.storage.deleteAll();
  }
}
