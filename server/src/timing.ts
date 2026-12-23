/**
 * When a room has something to do though nobody sends it anything: a game room (`dueTimes`) and the
 * group (`groupDueTimes`). A Durable Object has one alarm, so everything timed is worked out here
 * from what is saved, and the room sets the alarm to the earliest. An alarm that comes early does
 * nothing but set itself again.
 */
import type { GroupStore } from './group-store.ts';
import type { RoomStore } from './room-store.ts';

/** The decider has not acted for this long: the other player is told. */
export const IDLE_MS = 10_000;
/** A player who was here for this long while the other had to decide may end the game. */
export const WAIT_BEFORE_END_MS = 180_000;
/**
 * A socket nothing was heard from for this long is taken for gone, in both rooms: three of a client's
 * pings, which come every 25 seconds (protocol.ts). A page in the background may be held to one a minute.
 */
export const SILENT_MS = 75_000;
/** A finished game is deleted this long after its end, any other after nobody came near it. */
export const KEPT_MS = 7 * 24 * 60 * 60 * 1000;
/**
 * A game both players left stays this long after their rematch was made (and until it is): time for a
 * player who dropped just then to come back and learn the new game's id.
 */
export const REMATCH_HOLD_MS = 10 * 60 * 1000;
/** How long one call between a game room and the group may take. */
export const CALL_MS = 10_000;

/** The pause after the `tries`th call to the group: 15 s, doubling to an hour. */
export const retryAfter = (tries: number): number =>
  Math.min(15_000 * 2 ** (tries - 1), 60 * 60 * 1000);

/** The first of `times`, and `after`. With no times it is Infinity: there is nothing to wait for. */
const first = (times: readonly number[], after: number) => Math.min(...times) + after;

/**
 * When to say that the decider is idle, to close a socket that has been silent too long (`heard`: when
 * each open one last sent anything), to delete the room, and to call the group. Who is connected matters
 * only while somebody decides, so no other room wakes for silence.
 */
export function dueTimes(
  store: Pick<RoomStore, 'read'>,
  heard: readonly number[],
): Record<'idle' | 'silent' | 'remove' | 'group', number> {
  const seen = store.read('seen');
  const clock = store.read('clock');
  const over = store.read('over');
  let remove = Infinity;
  if (over) {
    remove = over.at + KEPT_MS;
    const saved = store.read('saved');
    const rematch = store.read('rematch');
    const making = rematch?.game !== undefined && !rematch.ready;
    if (saved?.p1 && saved.p2 && !making)
      remove = Math.min(remove, rematch?.ready ? rematch.at + REMATCH_HOLD_MS : over.at);
  } else if (seen !== undefined) remove = seen + KEPT_MS;
  return {
    idle: clock && clock.told === undefined ? clock.since + IDLE_MS : Infinity,
    silent: clock ? first(heard, SILENT_MS) : Infinity,
    remove,
    group: store.read('retry')?.at ?? Infinity,
  };
}

/** A challenge nobody answered is over after this long. */
export const CHALLENGE_MS = 120_000;
/**
 * A game still being made after this long never will be: the group was restarted while it waited for
 * the room, which it does for `CALL_MS` at most.
 */
export const MAKING_MS = CALL_MS + 5_000;
/** How long the group remembers a rematch it made: longer than a room asks for one (`KEPT_MS`). */
export const REMEMBER_MS = 8 * 24 * 60 * 60 * 1000;
/** How often a group looks whether it is still the current one, and its older games still played. */
export const CHECK_MS = 7 * 24 * 60 * 60 * 1000;

/**
 * When a socket has been silent too long (`heard`: when each open one last sent anything), a challenge
 * expires, a game is given up, a rematch is forgotten, and the weekly check is made.
 */
export function groupDueTimes(
  store: Pick<GroupStore, 'read'>,
  heard: readonly number[],
): Record<'silent' | 'challenge' | 'making' | 'forget' | 'check', number> {
  const challenges = store.read('challenges') ?? [];
  const games = Object.values(store.read('games') ?? {});
  return {
    silent: first(heard, SILENT_MS),
    challenge: first(
      challenges.map((c) => c.at),
      CHALLENGE_MS,
    ),
    making: first(
      games.filter((g) => g.making).map((g) => g.at),
      MAKING_MS,
    ),
    forget: first(Object.values(store.read('made') ?? {}), REMEMBER_MS),
    check: (store.read('checked') ?? Infinity) + CHECK_MS,
  };
}
