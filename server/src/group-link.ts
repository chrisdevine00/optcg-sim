/**
 * What a game room asks of its group (`GroupRoom`), and nothing more: the two calls below, made over
 * Durable Object RPC. The room is the one that remembers what is still to be said: it calls again
 * until a call succeeds (at most 7 days), so either call may arrive more than once, late, or after
 * the other. `GroupRoom` must give the same answer to a repeat and change nothing more.
 */
import type { PlayerId } from '@optcg/engine';
import type { Env } from './index.ts';
import type { GameServerMsg } from './protocol.ts';
import { refusal } from './refusals.ts';
import type { RoomInit, RoomStore, SeatDeck } from './room-store.ts';
import { GROUP_CALL_MS, KEPT_MS, retryAfter } from './timing.ts';

export interface NewGame {
  /** The id of the finished game. Asking also says that it is over (its `gameDone` may still be to come). */
  from: string;
  /**
   * The id for the new room. The asking room makes it once and saves it before it asks, so however
   * often this is asked there must be one new game. `GroupRoom` must remember the ids it has made, and
   * answer `ok` to one of them without posting to `/init` again, though both players are by then
   * playing in it. `/init` alone cannot tell: it answers 409 while the room exists, but a room that
   * was cancelled or deleted keeps nothing, and would answer 204 and start the game anew.
   */
  game: string;
  /** What to post to the new room's `/init` as it is: both decks are in it, so the game starts there. */
  init: RoomInit;
}

/** `busy`: one of the two is in another game by now. `bad-link`: the group no longer knows them. */
export type NewGameAnswer = { ok: true } | { ok: false; code: 'busy' | 'bad-link' };

export interface GameDone {
  game: string;
  /** `cancelled`: ended before it started. `deleted`: abandoned for 7 days without an end. */
  how: 'over' | 'cancelled' | 'deleted';
}

export interface GameGroup {
  /** Make the rematch's room and count both players as playing in it. */
  newGame(ask: NewGame): Promise<NewGameAnswer>;
  /**
   * Nobody is playing in this game any more. Said once per game (a finished game's later deletion
   * is not announced). It is about this game only: its players may already be playing in another.
   */
  gameDone(done: GameDone): Promise<void>;
}

/** The way to a group from its hash. An object, so that a test can put a fake in its place. */
export const groups = {
  of: (env: Env, hash: string): GameGroup =>
    env.GROUP.get(env.GROUP.idFromName(hash)) as unknown as GameGroup,
};

/**
 * Says what the group has still to hear from the game `from`. Only the room's alarm calls this, so
 * there is one call at a time; but messages are handled while a call waits, so what is saved is read
 * again after each. What fails is tried again later (`retry`).
 */
export async function callGroup(
  env: Env,
  from: string,
  store: RoomStore,
  tell: (msg: GameServerMsg) => void,
): Promise<void> {
  // The next try is set before this one: it stands also if the room is evicted while it waits.
  const tries = store.read('retry')!.tries + 1;
  store.write({ retry: { tries, at: Date.now() + retryAfter(tries) } });
  const group = groups.of(env, store.read('group')!);

  // First the rematch, which two people are waiting for.
  const asked = store.read('rematch');
  if (asked?.game && !asked.ready) {
    const { game } = asked;
    const init = rematchOf(store);
    const answer = await within(() => group.newGame({ from, game, init }));
    const now = store.read('rematch');
    if (answer && now?.game === game && !now.ready) {
      if (answer.ok) {
        store.write({ rematch: { ...now, ready: true, at: Date.now() } });
        tell({ t: 'rematch-ready', game });
      } else {
        // Nothing was made. They may ask again.
        store.write({}, ['rematch']);
        tell(refusal(answer.code));
      }
    }
  }

  const notice = store.read('notice');
  if (notice) {
    const { how } = notice;
    const told = await within(() => group.gameDone({ game: from, how }).then(() => true));
    if (told || Date.now() >= notice.at + KEPT_MS) {
      store.write({}, ['notice']);
      // It was all that was left of a deleted room.
      if (!store.read('seats')) return store.clear();
    }
  }

  const left = store.read('rematch');
  if (!store.read('notice') && !(left?.game && !left.ready)) store.write({}, ['retry']);
}

/** The same players, format and decks. The new room draws a seed and entropy of its own. */
function rematchOf(store: RoomStore): RoomInit {
  const { decks } = store.read('setup')!;
  const pools = store.read('pools');
  const deck = (p: PlayerId): SeatDeck => ({
    deck: decks[p],
    ...(pools?.[p] ? { pool: pools[p] } : {}),
  });
  return {
    seats: store.read('seats')!,
    group: store.read('group')!,
    format: store.read('format')!,
    decks: { p1: deck('p1'), p2: deck('p2') },
  };
}

/** What a call gives, or null if it fails or takes too long. */
async function within<T>(call: () => Promise<T>): Promise<T | null> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      call(),
      new Promise<null>((resolve) => {
        timer = setTimeout(() => resolve(null), GROUP_CALL_MS);
      }),
    ]);
  } catch {
    console.error('GameRoom: a call to the group failed');
    return null;
  } finally {
    clearTimeout(timer);
  }
}
