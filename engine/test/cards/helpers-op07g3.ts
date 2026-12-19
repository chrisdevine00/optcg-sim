/**
 * Helpers and fixtures for the OP-07 group 3 card tests (OP07-042 to OP07-087). Leaders whose own
 * script (or a later one) could act in these positions have their abilities cleared by `mk`.
 */
import type { PlayerSpec } from '@optcg/engine';
import { applyOp, withAbilities } from '../../src/testing.ts';
import type { TestGame } from '../fixtures/index.ts';
import { game, PLAIN_BLUE, V } from './helpers.ts';

export { PLAIN_BLUE, V };
export { activate, canPick, offeredAb, pickable } from './helpers-w3s.ts';
export { ids } from './helpers-op14g4.ts';

/** {Foxy Pirates} Leader [Foxy] (OP07-059), {Kuja Pirates} + Warlord Leader [Boa Hancock] (OP07-038), {The Vinsmoke Family} Leader [Vinsmoke Reiju] (OP06-042). */
export const FOXY_L = 'OP07-059';
export const KUJA_L = 'OP07-038';
export const VINS_L = 'OP06-042';
/** A Red Leader with no Warlord, Kuja, Foxy or Vinsmoke type. */
export const RED_L = 'ST01-001';
/** Warlord vanillas: [Jinbe] cost 2, [Gecko Moria] cost 4, [Dracule Mihawk] cost 6. */
export const WL = { c2: 'ST03-006', c4: 'OP02-054', c6: 'OP02-055' } as const;
/** [Edward Weevil] cost 3 (ST03-002) and cost 4 (OP08-042). */
export const WEEVIL = { c3: 'ST03-002', c4: 'OP08-042' } as const;
/** {Amazon Lily} [Sweetpea] cost 4, {Kuja Pirates} [Boa Sandersonia] cost 3 (OP07-050, on-play only). */
export const AMAZON = 'OP08-048';
export const KUJA = 'OP07-050';
/** {The Vinsmoke Family}: [Vinsmoke Niji] cost 5 (vanilla), [Vinsmoke Sanji] cost 1 (OP07-061, on-play only). */
export const NIJI = 'OP11-045';
export const SANJI = 'OP07-061';
/** {Foxy Pirates} [Komei] cost 4 (vanilla). */
export const KOMEI = 'EB02-034';
/** {CP9} vanillas, cost 4 and cost 2; {Thriller Bark Pirates} vanillas. */
export const CP = { a: 'OP03-082', b: 'OP03-084' } as const;
export const TB = ['ST12-005', 'OP06-094', 'OP02-054', 'OP14-101'] as const;
/** [Boa Hancock] Character, cost 3, 1000 power (ST03-013). */
export const HANCOCK_C = 'ST03-013';

/** p2's turn (turn 4). */
export const OPP = { turn: 4, activePlayer: 'p2' } as const;

const CLEAR = [FOXY_L, KUJA_L, VINS_L, HANCOCK_C];

/** p1 with 10 active DON!! and the {Warlord} Leader ST03-001 unless given. Leader texts cleared. */
export function mk(
  p1: Partial<PlayerSpec> = {},
  p2: Partial<PlayerSpec> = {},
  extra: Parameters<typeof game>[2] = {},
): TestGame {
  const g = game(
    { leader: PLAIN_BLUE, costArea: { active: 10, rested: 0 }, ...p1 },
    { leader: PLAIN_BLUE, ...p2 },
    extra,
  );
  for (const id of CLEAR) {
    try {
      g.state = withAbilities(g.state, id, []);
    } catch {
      /* not in this game */
    }
  }
  return g;
}

/** Change `target`'s cost by `n` for the turn (a stand-in for an effect that did it). */
export function costMod(
  g: TestGame,
  target: string,
  n: number,
  controller: 'p1' | 'p2' = 'p1',
): void {
  g.state = applyOp(g.state, {
    op: 'modifier',
    mod: { kind: 'cost', target, amount: n, duration: { kind: 'thisTurn', turn: 3 }, controller },
  }).state;
}
