/**
 * Does a card do something when it attacks, whether or not the attack wins? Read from its script
 * (card text is public). An attack that cannot win as declared is still worth declaring for such a
 * card: Rocks.D.Xebec's Leader draws when it attacks, Tony Tony.Chopper sets itself active.
 */
import { SCRIPTS } from '@optcg/cards';

const cache = new Map<string, boolean>();

export function hasOnAttackEffect(cardId: string | null | undefined): boolean {
  if (!cardId) return false;
  let v = cache.get(cardId);
  if (v === undefined) {
    v = JSON.stringify(SCRIPTS[cardId]?.abilities ?? []).includes('whenAttacking');
    cache.set(cardId, v);
  }
  return v;
}
