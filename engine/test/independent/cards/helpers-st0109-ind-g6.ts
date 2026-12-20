/**
 * Helpers for the independent tests of ST-01-09 group 6 (ST09-004..015 and the block 1 promos
 * P-001..P-014). Public API, frozen fixtures and the earlier kits only.
 */
import { act, passBlock } from '../helpers.ts';
import type { TestGame } from '../../fixtures/index.ts';
import { kind } from './kit.ts';

export * from './helpers-op03-ind-g5.ts';
export { act, canAttack, decision, play, result } from '../helpers.ts';
export { at } from './helpers-st37-38.ts';
export { lightning } from './op18/kit-c.ts';

/** Yellow {Land of Wano} and other scenery used by the group (stats checked against cards/data). */
export const SC = {
  /** ST09-006 Kouzuki Momonosuke: Yellow, cost 2, 4000, Counter +1000, {Land of Wano}, vanilla. */
  yellowWano2: 'ST09-006',
  /** ST09-011 Monkey.D.Luffy: Yellow, cost 3, 5000, Counter +1000, {Land of Wano}, vanilla. */
  yellowWano3: 'ST09-011',
  /** ST09-013 Yamato: Yellow, cost 5, 7000, Counter +1000, {Land of Wano}, vanilla. */
  yellowWano5: 'ST09-013',
  /** ST09-003 Ulti: Yellow, cost 4, 6000, Counter +1000, {Animal Kingdom Pirates} (not Land of Wano), vanilla. */
  yellowOther4: 'ST09-003',
  /** OP01-006 Otama: Red, cost 1, {Land of Wano} (not yellow); only an [On Play]. */
  redWano1: 'OP01-006',
  /** ST09-009 Fugetsu Omusubi: Yellow, cost 3, {Land of Wano}, no effect text. */
  omusubi: 'ST09-009',
} as const;

/** Distinct Life fillers (none has a [Trigger]). */
export const LF = ['OP01-023', 'OP02-006', 'OP01-018', 'OP02-007', 'OP02-020'] as const;

/** Finish an attack already declared: no block, no Counter, Life [Trigger]s declined. */
export function finish(g: TestGame): void {
  if (kind(g) === 'block') passBlock(g);
  for (let i = 0; i < 12; i++) {
    const k = kind(g);
    if (k === 'counter') act(g, { type: 'endCounter' });
    else if (k === 'trigger') act(g, { type: 'trigger', activate: false });
    else break;
  }
}
