/**
 * Constants and helpers for the OP-04 group 2 card tests (OP04-021 to OP04-043, OP04-119). Every card
 * named below is a vanilla, or a card whose text is inert where the test puts it.
 */
import type { PlayerSpec } from '@optcg/engine';
import type { TestGame } from '../fixtures/index.ts';
import { mk as mk15, opp } from './helpers-lfc.ts';

export {
  mk,
  opp,
  accept,
  decline,
  none,
  option,
  pick,
  play,
  payDon,
  dec,
  don,
  expectDecision,
  hand,
  trash,
  times,
  V,
  PLAIN_BLUE,
  canPick,
  pickable,
  offeredAb,
  activate,
  p2Attacks,
  finishBattle,
  koByEffect,
  settle,
  raiseCost,
  costOf,
} from './helpers-lfc.ts';
export { rested, attackLeader } from './helpers-a09g1.ts';
export { at, isRested } from './helpers-op12g1.ts';
export { counterStep, useCounter, finishOrder } from './helpers-luffyace.ts';
export { passBlock, endCounter, takeDamage } from './helpers.ts';
export { BLK } from './helpers-a09g1.ts';
export { triggerGame } from './helpers-op13g2.ts';

/** A {Donquixote Pirates} Leader ([Donquixote Doflamingo], Blue): its only text is a [When Attacking]. */
export const DP_LEADER = 'OP01-060';
/** {Donquixote Pirates} vanillas: cost 3 [Bellamy], cost 4 [Buffalo], cost 5 [Diamante]. */
export const DPC = { c3: 'OP05-035', c4: 'OP10-073', c5: 'OP10-068' } as const;
/** A Green vanilla Character with cost 5 [Franky] and one with cost 4 [Jean Bart]. */
export const GREEN5 = 'OP02-039';
export const GREEN4 = 'OP01-045';
/** A cost 8 vanilla [John Giant]. */
export const COST8 = 'OP05-044';
/** {East Blue} vanillas: cost 1 [Alvida], cost 3 [Grandpa Ryu]. */
export const EB1 = 'OP03-023';
export const EB3 = 'EB02-029';
/** A <Slash> vanilla Character: cost 2 [Wire], 4000 power. */
export const SLASH2 = 'OP01-053';

export type Spec = Partial<PlayerSpec>;
export type Chars = NonNullable<PlayerSpec['characters']>;
export type G = TestGame;

/**
 * p2's turn: p2 (with 5 active DON!!) attacks p1's Leader with its first Character, `p1` having the
 * given board. Stops at p1's first decision ([On Your Opponent's Attack] or the Block Step).
 */
export function oppAttacks(
  p1: Partial<PlayerSpec> & { leader: PlayerSpec['leader'] },
  p2chars: PlayerSpec['characters'] = ['OP01-107'],
  p2: Spec = {},
): TestGame {
  const g = mk15(
    p1,
    { leader: 'ST03-001', characters: p2chars, costArea: { active: 5, rested: 0 }, ...p2 },
    opp,
  );
  const first = p2chars[0]!;
  const card = typeof first === 'string' ? first : first.card;
  g.act({ type: 'attack', attacker: g.find('p2', 'characters', card), target: g.leader('p1') });
  return g;
}
