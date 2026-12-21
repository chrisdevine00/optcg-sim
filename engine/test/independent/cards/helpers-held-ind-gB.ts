/**
 * Helpers for the independent tests of held group B (OP09-081, OP12-020, OP13-003, OP15-022).
 * Public API and frozen fixtures only.
 */
import { type InstanceId, type PlayerId } from '@optcg/engine';
import {
  act,
  attack,
  at,
  decision,
  endBattle,
  kind,
  pos,
  VN,
  type Side,
} from './helpers-st37-38.ts';
import { abilities, choices, payWith } from './kit.ts';
import type { TestGame } from '../../fixtures/index.ts';

export * from './helpers-st37-38.ts';
export { abilities, payWith };

/** OP01-006 Otama: cost 1, 0 power. [On Play] Give up to 1 of your opponent's Characters -2000 power during this turn. */
export const OTAMA = 'OP01-006';
/** OP02-113 Helmeppo: Black, cost 3, 3000. [When Attacking] Give up to 1 opponent Character -2 cost during this turn. */
export const HELMEPPO = 'OP02-113';
/** OP12-005 Shiki: cost 8, 10000, vanilla. */
export const COST8 = VN.c8;
/** P-015 Sunny-Kun: cost 1 vanilla. */
export const COST1 = VN.c1;
/** OP01-023 Marco: cost 3, 5000 vanilla (base cost 3). */
export const COST3 = VN.c3;
/** OP02-020 LittleOars Jr.: cost 7, 9000 vanilla. */
export const COST7 = VN.c7;

export const TEACH = 'OP09-081';
export const ROGER = 'OP13-003';
export const ZORO = 'OP12-020';
export const BROOK = 'OP15-022';

export { act, attack, at, decision, endBattle, kind, pos };
export type { Side };

/** Is there a pending decision of this kind for this player? */
export const owes = (g: TestGame, who: PlayerId, k: string) =>
  decision(g)?.player === who && decision(g)?.kind === k;

/** Instances offered by the pending choose. */
export const offeredInstances = (g: TestGame): InstanceId[] => choices(g);
