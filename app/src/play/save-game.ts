/**
 * The PlayRoute save seam (M8 WP0): `onGameOver(record) → store.saveGame`. One call per finished
 * game against the AI; never for hotseat, never before the game is over, never twice. WP5 swaps the
 * store behind it for IndexedDB; the caller does not change. A friend game can be opened again after its
 * end, on another day too, so its row is looked for first and left as it is.
 */
import type { GameResult, PlayerId } from '@optcg/engine';
import type { AiTier } from '@optcg/ai';
import type { SessionRecord } from '../session/index.ts';
import { getStore } from '../store/index.ts';
import {
  MEMORY_MODE_KEEP,
  MEMORY_MODE_MAX_CHARS,
  pruneStash,
  stashGame,
  unstashGame,
  waitingGame,
} from '../store/pending.ts';
import { reportStoreError, retryStashed } from '../store/open.ts';
import { UNFINISHED, type GameMeta, type ReviewStore, type StoredGame } from '../store/types.ts';

/** What the saver reads from a game: a `GameController` fits through `sourceOf`. */
export interface SaveSource {
  /** A game against the AI or a friend is saved: hotseat and watch-mode games are not. */
  mode: 'ai' | 'hotseat' | 'watch' | 'friend';
  me: PlayerId;
  /** Of the AI. */
  tier?: AiTier;
  /** A friend game: the server's id of it, the friend's name, and whether it was ended with no winner. */
  gameId?: string;
  opponentName?: string;
  unfinished?: boolean;
  result: GameResult | null;
  record(): SessionRecord;
  leaderOf(p: PlayerId): string;
  deckName?: string;
  /** The deck id the human played, and the opponent's meta archetype id (the Train page's records). */
  myDeck?: string;
  opponentArchetype?: string;
  /** The last game turn. */
  turn(): number;
}

export function metaFrom(src: SaveSource, record: SessionRecord, endedAt: number): GameMeta {
  const r = src.result;
  return {
    result: !r || !('winner' in r) ? 'draw' : r.winner === src.me ? 'won' : 'lost',
    me: src.me,
    myLeader: src.leaderOf(src.me),
    opponentLeader: src.leaderOf(src.me === 'p1' ? 'p2' : 'p1'),
    ...(src.mode === 'friend'
      ? { mode: 'friend', ...(src.opponentName ? { opponentName: src.opponentName } : {}) }
      : { tier: src.tier }),
    deckName: src.deckName ?? '',
    ...(src.myDeck ? { myDeck: src.myDeck } : {}),
    ...(src.opponentArchetype ? { opponentArchetype: src.opponentArchetype } : {}),
    turns: src.turn(),
    endedAt,
    tags: [
      ...(record.rewinds.length > 0 ? ['Rewound'] : []),
      ...(src.unfinished ? [UNFINISHED] : []),
    ],
    versions: record.versions,
  };
}

/** The id a friend game is saved with: one game on the server is one row here. */
export const friendGameId = (gameId: string): string => `f${gameId}`;

export class GameSaver {
  private saved = new WeakMap<object, string>();
  /** Friend games being saved now, by id. */
  private readonly saving = new Map<string, Promise<string | null>>();

  constructor(
    private readonly store: () => ReviewStore = getStore,
    private readonly now: () => number = Date.now,
    /** Called when a save fails (quota, storage off); the game itself is unaffected. */
    private readonly onError: (e: unknown) => void = reportStoreError,
    /** The synchronous safety copy's storage; null skips it. */
    private readonly stash: Storage | null | undefined = undefined,
  ) {}

  /** The saved id of this game, once saved. */
  idOf(key: object): string | undefined {
    return this.saved.get(key);
  }

  /**
   * Call on every change of the game. Saves once, when the game against the AI is over. `key` is the
   * game's identity (its controller). Resolves to the saved id, or to null if it is not saved. For a
   * friend game call it once it is over: a game saved before resolves to its id too.
   */
  observe(key: object, src: SaveSource): Promise<string | null> {
    if (src.mode === 'friend') return this.friend(src);
    if (src.mode !== 'ai' || !src.result || this.saved.has(key)) return Promise.resolve(null);
    const record = src.record();
    const endedAt = this.now();
    const id = `g${endedAt.toString(36)}-${Math.abs(('setup' in record.start ? record.start.setup.seed : record.start.scenario.seed) | 0).toString(36)}`;
    this.saved.set(key, id);
    return this.write({ id, record, meta: metaFrom(src, record, endedAt) });
  }

  private friend(src: SaveSource): Promise<string | null> {
    if (!src.result || !src.gameId) return Promise.resolve(null);
    const id = friendGameId(src.gameId);
    const running = this.saving.get(id);
    if (running) return running;
    const saving = this.friendOnce(id, src).finally(() => this.saving.delete(id));
    this.saving.set(id, saving);
    return saving;
  }

  private async friendOnce(id: string, src: SaveSource): Promise<string | null> {
    // Now, not when the store has answered.
    const endedAt = this.now();
    // One that is waiting has its first date.
    const game = (): StoredGame => {
      const waiting = waitingGame(id, this.stash);
      if (waiting) return waiting;
      const record = src.record();
      return { id, record, meta: metaFrom(src, record, endedAt) };
    };
    try {
      if (await this.store().getGame(id)) return id;
    } catch (e) {
      // It may be there, with a review: it waits, and goes in later only if it is not.
      stashGame(game(), this.stash);
      this.onError(e);
      return null;
    }
    return this.write(game());
  }

  private write(game: StoredGame): Promise<string | null> {
    const { id } = game;
    const store = this.store();
    // A reload before IndexedDB commits must not lose the game: keep a synchronous copy until it
    // has. With no IndexedDB the copy is the only one that survives a reload, so it stays (bounded).
    const durable = store.kind === 'indexeddb';
    stashGame(game, this.stash, durable ? Infinity : MEMORY_MODE_MAX_CHARS);
    return store.saveGame(game).then(
      () => {
        if (durable) {
          unstashGame(id, this.stash);
          // The store took this one: any game an earlier failed save left waiting may fit now.
          void retryStashed(this.stash);
        } else pruneStash(MEMORY_MODE_KEEP, this.stash);
        return id;
      },
      (e: unknown) => {
        // Full, or at the 200-game cap: the finished game is kept, never dropped. It is saved again
        // after a delete, from "Save this game", or at the next start.
        this.onError(e);
        return null;
      },
    );
  }
}

export const gameSaver = new GameSaver();
