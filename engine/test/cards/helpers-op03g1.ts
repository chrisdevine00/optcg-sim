/**
 * Constants and helpers for the OP-03 group 1 card tests (OP03-001 to OP03-016, OP03-021, -022,
 * -058, -076, -077, -099). Every card named below is a vanilla, or a card whose text is inert where
 * the test puts it.
 */
import type { InstanceId } from '@optcg/engine';
import { withAbilities, type Ability } from '../../src/testing.ts';
import type { TestGame } from '../fixtures/index.ts';

export { mk, RED_LEADER, boost, EB, EVENT, PLAIN3 } from './helpers-op15g1.ts';
export {
  attackLeader,
  finishBattle,
  rested,
  OPP,
  ids,
  koByEffect,
  settle,
  canPick,
  activate,
  offeredAb,
  canBlockWith,
  oppAttack,
  koedInBattle,
  shrink,
  V,
  PLAIN_BLUE,
  PLAIN_PURPLE,
} from './helpers-a09g1.ts';
export { koBy } from './helpers-w3s.ts';

/** A red vanilla with a [Trigger] "Play this card" (cost 2, 3000 power; nothing else on it). */
export const TRIGGER_RED = 'OP01-009';
/** An Event and a Stage with no scripts (cost 3 / cost 1). */
export const STAGE = 'OP04-096';

/** Does the legal list offer an attack of `attacker` on `target`? */
export const canAttack = (g: TestGame, attacker: InstanceId, target: InstanceId): boolean =>
  g.isLegal({ type: 'attack', attacker, target, player: 'p1' });

/** Give the card `card` (any zone) a planted [Activate: Main] that does `action`. */
export function plantOn(g: TestGame, card: string, action: Record<string, unknown>): void {
  g.state = withAbilities(g.state, card, [
    {
      id: 'planted',
      kind: 'activate',
      when: 'activateMain',
      effect: [{ do: action }],
    } as unknown as Ability,
  ]);
}
