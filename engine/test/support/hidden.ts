/**
 * What is hidden from a player, for the leak properties: the engine's (test/property/leaks.test.ts)
 * and the friend-play server's (server/test/leaks.test.ts), so both mean the same by it.
 */
import type { PlayerId } from '../../src/index.ts';
import { canSee } from '../../src/project.ts';
import type { State } from '../../src/state.ts';

const PLAYERS: PlayerId[] = ['p1', 'p2'];

/** Ids `viewer` cannot see. A Life card on a damage decision is hidden from the non-owner only. */
export function hiddenFrom(s: State, viewer: PlayerId): string[] {
  // A damage frame at any depth (an effect frame can sit on it, as with `damageDealt`): its owner
  // has seen the Life card being checked (as `determinize.ts` does).
  const pending = new Set<string>();
  for (const f of s.stack) if (f.f === 'damage' && f.pending) pending.add(f.pending);
  return Object.keys(s.cards).filter(
    (id) => !canSee(s, id, viewer) && !(pending.has(id) && s.cards[id]!.owner === viewer),
  );
}

/** The same position with the cards hidden from `viewer` dealt out differently, each owner's own. */
export function permuted(s: State, viewer: PlayerId, order: number[]): State {
  const cardsCopy = { ...s.cards };
  for (const owner of PLAYERS) {
    const ids = hiddenFrom(s, viewer).filter((id) => s.cards[id]!.owner === owner);
    const printed = ids.map((id) => s.cards[id]!.card);
    const perm = ids
      .map((_, i) => i)
      .sort((x, y) => (order[x % order.length] ?? 0) - (order[y % order.length] ?? 0) || x - y);
    ids.forEach((id, i) => (cardsCopy[id] = { ...cardsCopy[id]!, card: printed[perm[i]!]! }));
  }
  return { ...s, cards: cardsCopy };
}
