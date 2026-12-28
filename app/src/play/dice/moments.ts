/**
 * What happens to the dice, as it is seen: for sounds, which are not made here. `onDice` hears each
 * moment as the picture shows it, whoever throws. With the flat dice (reduced motion, no WebGL) there
 * is no throw to see, so only `rest` and `result` come.
 */
import type { PlayerId } from '@optcg/engine';

export type DiceMoment =
  /** The player picks up their die. */
  | { k: 'lift'; player: PlayerId }
  /** A die leaves the hand. `speed`: 0 (dropped) to 1 (flung). */
  | { k: 'throw'; player: PlayerId; speed: number }
  /** A die hits the mat, at every bounce. `force`: 0 (a tap) to 1 (the hardest). */
  | { k: 'hit'; player: PlayerId; force: number }
  /** A die lies still, with its number up. */
  | { k: 'rest'; player: PlayerId; value: number }
  /** Both lie still: who won, or null for a tie. */
  | { k: 'result'; winner: PlayerId | null };

const heard = new Set<(m: DiceMoment) => void>();

export function onDice(fn: (m: DiceMoment) => void): () => void {
  heard.add(fn);
  return () => {
    heard.delete(fn);
  };
}

export const diceMoment = (m: DiceMoment): void => heard.forEach((fn) => fn(m));
