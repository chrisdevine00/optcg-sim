/**
 * When a game room has something to do though nobody sends it anything. A Durable Object has one
 * alarm, so everything timed is worked out here from what is saved, and the room sets the alarm to
 * the earliest. An alarm that comes early does nothing but set itself again.
 */
import type { RoomStore } from './room-store.ts';

/** The decider has not acted for this long: the other player is told. */
export const IDLE_MS = 10_000;
/** A player who was here for this long while the other had to decide may end the game. */
export const WAIT_BEFORE_END_MS = 180_000;
/** A finished game is deleted this long after its end, any other after nobody came near it. */
export const KEPT_MS = 7 * 24 * 60 * 60 * 1000;
/**
 * A game both players saved stays this long after a rematch was asked for or made: time for the other
 * to answer, and for a player who dropped just then to come back and learn the new game's id.
 */
export const REMATCH_HOLD_MS = 10 * 60 * 1000;
/** How long one call to the group may take. */
export const GROUP_CALL_MS = 10_000;

/** The pause after the `tries`th call to the group: 15 s, doubling to an hour. */
export const retryAfter = (tries: number): number =>
  Math.min(15_000 * 2 ** (tries - 1), 60 * 60 * 1000);

/** When to say that the decider is idle, to delete the room, and to call the group. */
export function dueTimes(
  store: Pick<RoomStore, 'read'>,
): Record<'idle' | 'remove' | 'group', number> {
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
      remove = Math.min(remove, rematch ? rematch.at + REMATCH_HOLD_MS : over.at);
  } else if (seen !== undefined) remove = seen + KEPT_MS;
  return {
    idle: clock && clock.told === undefined ? clock.since + IDLE_MS : Infinity,
    remove,
    group: store.read('retry')?.at ?? Infinity,
  };
}
