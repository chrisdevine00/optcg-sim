/**
 * Shared scenery and small helpers for the independent tests of P-rest group 2 (P-090 .. P-148).
 * Public API, frozen fixtures and the shared independent helpers only. Stats are noted next to each.
 */
import type { CardId, InstanceId, PlayerSpec } from '@optcg/engine';
import type { TestGame } from '../../fixtures/index.ts';
import { blockers, canAttack } from '../helpers.ts';
import { act, at, atMain, decision, kind, LD as LD0, pos, VN } from './helpers-st37-38.ts';

export * from './helpers-st37-38.ts';

/** Leaders used as scenery (none has an effect that fires unprompted in these tests). */
export const LD = {
  ...LD0,
  /** ST06-001 Sakazuki: Black, 5000, 5 Life, {Navy}. Only an [Activate: Main]. */
  navy: 'ST06-001',
  /** OP11-041 Nami: Blue/Yellow, 5000, 5 Life, {Straw Hat Crew}. Named [Nami]. Effects need Life removal / an attack. */
  nami: 'OP11-041',
} as const;

/** Say yes if the engine asks an `optional` now; returns whether it asked. */
export function yesIfOptional(g: TestGame): boolean {
  if (decision(g)?.kind === 'optional') {
    act(g, { type: 'optional', accept: true });
    return true;
  }
  return false;
}

/** Events used as hand fodder. */
export const X = {
  /** OP18-040 Diable Jambe Flambe Shot: Green Event, cost 4. [Main] K.O. up to 1 of the opponent's rested Characters with cost 7 or less. */
  ko: 'OP18-040',
} as const;

/** Scenery Characters with the stats a test relies on. */
export const S = {
  /** ST07-002 Charlotte Anana: Yellow, cost 1, 3000, Counter +1000, {Big Mom Pirates}. Vanilla. */
  bm1: 'ST07-002',
  /** OP03-103 Bobbin the Disposer: Yellow, cost 2, 4000, Counter +1000, {Big Mom Pirates}. Vanilla. */
  bm2: 'OP03-103',
  /** ST07-012 Baron Tamago: Yellow, cost 4, 6000, Counter +1000, {Big Mom Pirates}. Vanilla. */
  bm4: 'ST07-012',
  /** OP04-107 Charlotte Perospero: Yellow, cost 6, 8000, Counter +1000, {Big Mom Pirates}. Vanilla. */
  bm6: 'OP04-107',
  /** EB01-055 Charlotte Compote: Yellow, cost 7, 9000, Counter +1000, {Big Mom Pirates}. Vanilla. */
  bm7: 'EB01-055',
  /** OP08-065 Charlotte Smoothie: Purple, cost 7, 9000, Counter +1000, {Big Mom Pirates}. Another card named [Charlotte Smoothie]. */
  smoothie: 'OP08-065',
  /** OP11-032 Surume: Green, cost 5, 6000, Counter +2000, {Animal}/{Fish-Man Island}. Vanilla. */
  fmi5: 'OP11-032',
  /** OP11-026 Scaled Neptunian: Green, cost 6, 8000, Counter +1000, {Neptunian}. Vanilla. */
  nep6: 'OP11-026',
  /** OP11-027 Bulge-Eyed Neptunian: Green, cost 4, 6000, no Counter, {Neptunian}. Effect only with a [Shirahoshi] Leader. */
  nep4: 'OP11-027',
  /** OP11-028 Lord of the Coast: Green, cost 4, 5000, {East Blue}/{Neptunian}. [On Play] and a [Trigger]. */
  nep4b: 'OP11-028',
  /** OP15-033 Hody Jones: Green, cost 4, 5000, {Fish-Man Island}. Has an [On Play]. */
  fmi4: 'OP15-033',
  /** OP13-011 Nefeltari Cobra: Red, cost 5, 6000, Counter +2000, {Alabasta}. Vanilla. */
  c5low: 'OP13-011',
  /** ST29-010 Franky: Yellow, cost 5, 6000, Counter +2000, {Straw Hat Crew}/{Egghead}. Vanilla. */
  egg5: 'ST29-010',
  /** OP13-101 Atlas: Yellow, cost 5, 6000, Counter +2000, {Scientist}/{Egghead}. Vanilla. */
  egg5b: 'OP13-101',
  /** ST21-006 Stussy: Red, cost 3, 5000, Counter +1000, {Egghead}. Vanilla. */
  egg3: 'ST21-006',
  /** OP03-100 Kingbaum: Yellow, cost 3, 5000, no Counter, {Big Mom Pirates}/{Homies}. Vanilla with a [Trigger]. */
  yTrig5000: 'OP03-100',
  /** OP08-104 Charlotte Poire: Yellow, cost 1, 2000, Counter +1000, {Big Mom Pirates}. Vanilla with a [Trigger]. */
  yTrig2000: 'OP08-104',
  /** OP07-113 Roronoa Zoro: Yellow, cost 5, 6000, Counter +1000. Vanilla with a [Trigger]. */
  yTrig6000: 'OP07-113',
  /** ST09-011 Monkey.D.Luffy: Yellow, cost 3, 5000, Counter +1000, {Land of Wano}/{Straw Hat Crew}. Vanilla, no [Trigger]. */
  yPlain5000: 'ST09-011',
  /** OP01-009 Carrot: Red, cost 2, 3000, Counter +1000, {Minks}. Vanilla with a [Trigger]. */
  rTrig3000: 'OP01-009',
  /** OP02-107 Doberman: Black, cost 2, 4000, Counter +1000, {Navy}. Vanilla. */
  navy2: 'OP02-107',
  /** OP14-088 Miss.MerryChristmas(Drophy): Black, cost 1, 2000, Counter +2000, {Baroque Works}. [On K.O.] effect only. */
  bwKO: 'OP14-088',
  /** OP14-085 Miss.Goldenweek(Marianne): Black, cost 1, 2000, Counter +2000, {Baroque Works}. [On K.O.] effect only. */
  bwKO2: 'OP14-085',
  /** OP02-053 Crocodile: Blue, cost 5, 7000, {Impel Down}/{Former Baroque Works}. Vanilla. Type includes "Baroque Works". */
  formerBW: 'OP02-053',
  /** ST06-009 Fullbody: Black, cost 2, 4000, {Navy}. Vanilla. */
  fullbody: 'ST06-009',
} as const;

/** Answer a "how many" question of an "up to N" effect with the count `n` (a `mode` choose with `{ option }` picks). */
export function pickCount(g: TestGame, n: number): void {
  const d = decision(g);
  if (d?.kind !== 'choose' || !d.options?.some((o) => o.id === String(n))) {
    throw new Error(`Expected a count question offering ${n}, got ${JSON.stringify(d)}`);
  }
  act(g, { type: 'pick', choice: { option: String(n) } });
}

export type { CardId, InstanceId, PlayerSpec };
export { blockers, canAttack, act, at, atMain, decision, kind, pos, VN };
