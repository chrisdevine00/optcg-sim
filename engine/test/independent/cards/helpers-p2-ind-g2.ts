/**
 * Shared scenery for the independent tests of the block 2 promos, group 2. Public API, frozen
 * fixtures and the shared independent helpers only.
 */
import { queries, type CardId, type InstanceId, type PlayerId } from '@optcg/engine';
import type { TestGame } from '../../fixtures/index.ts';
import { act, at, atMain, decision, kind, LD, pos, VN } from './helpers-st37-38.ts';

export * from './helpers-st37-38.ts';

/** Scenery used by this group. Stats noted next to each. */
export const S = {
  /** ST11-001 Uta: Green Leader, 5000, 5 Life, {FILM}. [DON!! x1][When Attacking] only. Named [Uta]. */
  utaLeader: 'ST11-001',
  /** OP13-023 Uta: Green, cost 4, 5000, Counter +1000, {FILM}. [On Play] / [On K.O.] only. Named [Uta]. */
  utaChar: 'OP13-023',
  /** OP02-028 Usopp: Green, cost 3, 5000, Counter +1000, {FILM}/{Straw Hat Crew}. Vanilla. */
  film3: 'OP02-028',
  /** OP02-033 Jinbe: Green, cost 2, 4000, Counter +1000, {FILM}/{Fish-Man}/{Straw Hat Crew}. Vanilla. */
  film2: 'OP02-033',
  /** OP02-039 Franky: Green, cost 5, 7000, Counter +1000, {FILM}/{Straw Hat Crew}. Vanilla. */
  film5: 'OP02-039',
  /** OP02-043 Roronoa Zoro: Green, cost 4, 6000, Counter +1000, {FILM}/{Straw Hat Crew}/{Supernovas}. Vanilla. */
  film4: 'OP02-043',
  /** ST03-013 Boa Hancock: Blue, cost 3, 1000, Counter +1000, {Kuja Pirates}/{Seven Warlords}. [Blocker] only. */
  kuja: 'ST03-013',
  /** ST06-008 Hina: cost 3. [On Play] give up to 1 opponent Character -4 cost during this turn. */
  hina: 'ST06-008',
} as const;

export const restedOf = (g: TestGame, i: InstanceId) => g.card(i).rested;
export const handN = (g: TestGame, p: PlayerId = 'p1') => g.zone(p, 'hand').length;
export const lifeIds = (g: TestGame, p: PlayerId = 'p1') => g.zone(p, 'life').map((c) => c.card);
export const deckIds = (g: TestGame, p: PlayerId = 'p1') => g.zone(p, 'deck').map((c) => c.card);

/** The Main-Phase `activate` actions on `card`. */
export function activations(g: TestGame, card: InstanceId) {
  return g.legal().filter((a) => a.type === 'activate' && a.card === card);
}

export { at, atMain, act, decision, kind, LD, pos, VN, queries };
export type { CardId };

/** Distinct targets the deciding player may attack with `attacker` now. */
export function attackTargets(g: TestGame, attacker: InstanceId): InstanceId[] {
  return [
    ...new Set(
      g.legal().flatMap((a) => (a.type === 'attack' && a.attacker === attacker ? [a.target] : [])),
    ),
  ].sort();
}

export { activate, canActivate, abilities } from './kit.ts';
