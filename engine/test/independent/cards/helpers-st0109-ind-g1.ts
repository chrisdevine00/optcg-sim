/**
 * Helpers for the independent tests of ST-01/ST-02 group 1. Public API and frozen fixtures only.
 */
import { queries, type InstanceId, type PlayerId } from '@optcg/engine';
import { blockers } from '../helpers.ts';
import type { TestGame } from '../../fixtures/index.ts';
import { act, at, kind, passBlock, pos, VN } from './helpers-st37-38.ts';

export * from './helpers-st37-38.ts';
export { blockers };

/** Vanilla {Straw Hat Crew} Characters. */
export const SH = {
  /** ST01-008 Nico Robin: Red, cost 3, 5000, Counter +1000, {Straw Hat Crew}. */
  robin: 'ST01-008',
  /** ST01-010 Franky: Red, cost 4, 6000, Counter +1000, {Straw Hat Crew}. */
  franky: 'ST01-010',
} as const;

/** Characters whose only relevant text is [Blocker]. */
export const BL = {
  /** OP02-012 Blenheim: Red, cost 2, 3000, no Counter, [Blocker] only. */
  b3000: 'OP02-012',
  /** OP18-107 Nero: Yellow, cost 4, 4000, Counter +1000, [Blocker] only ([Trigger] on the card is not in play). */
  b4000: 'OP18-107',
  /** OP08-072 Biscuit Warrior: Purple, cost 5, 5000, Counter +1000, [Blocker] only. */
  b5000: 'OP08-072',
  /** OP01-044 Shachi: Green, cost 3, 4000, Counter +1000, [Blocker]; [On Play] only. */
  b4000c3: 'OP01-044',
} as const;

/** Other vanilla scenery. */
export const SC = {
  /** ST02-002 Vito: Green, cost 3, 5000, Counter +1000, {Firetank Pirates}. */
  vito: 'ST02-002',
  /** ST02-006 Koby: Green, cost 4, 6000, Counter +1000, {Navy}. */
  koby: 'ST02-006',
  /** ST02-011 Heat: Green, cost 2, 4000, Counter +1000, {Kid Pirates}. */
  heat: 'ST02-011',
  /** ST02-012 Bepo: Green, cost 1, 3000, Counter +1000, {Heart Pirates}/{Minks}. */
  bepo: 'ST02-012',
  /** OP01-045 Jean Bart: Green, cost 4, 6000, Counter +1000, {Heart Pirates}. */
  jeanBart: 'OP01-045',
  /** OP10-101 Urouge: Green, cost 5, 7000, Counter +1000, {Fallen Monk Pirates}/{Supernovas}. */
  supernova5: 'OP10-101',
  /** OP07-028 Scratchmen Apoo: Green, cost 6, 8000, Counter +1000, {On-Air Pirates}/{Supernovas}. */
  supernova6: 'OP07-028',
} as const;

export const don = (g: TestGame, p: PlayerId) => queries.don(g.state, p);

/** Cards with ids in a zone, in zone order. */
export const idsIn = (g: TestGame, p: PlayerId, zone: Parameters<TestGame['zone']>[1]): string[] =>
  g.zone(p, zone).map((c) => c.card);

/** DON!! given to one card. */
export const givenTo = (g: TestGame, i: InstanceId): number => g.card(i).don;

/** The opponent's attack: p2 (active) attacks p1's Leader with `attacker`; stops at p1's Block Step. */
export function theyHitLeader(g: TestGame, attacker: InstanceId): void {
  act(g, { type: 'attack', attacker, target: g.leader('p1') });
}

/** True if the Block Step is pending and `blocker` may be chosen. */
export function canBlockWith(g: TestGame, blocker: InstanceId): boolean {
  return kind(g) === 'block' && blockers(g).includes(blocker);
}

/** p1 attacks p2's Leader with `attacker` and the pending decision is whatever comes first. */
export function hitLeader(g: TestGame, attacker: InstanceId): void {
  act(g, { type: 'attack', attacker, target: g.leader('p2') });
}

export { at, passBlock, pos, VN };
export type { TestGame };
