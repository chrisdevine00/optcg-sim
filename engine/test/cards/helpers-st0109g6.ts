/** Helpers for the ST-01-09 group 6 card tests (ST09-xxx and the block 1 promos). */
import type { TestGame } from '../fixtures/index.ts';
import { dec } from './helpers.ts';

export * from './helpers-st0109g4.ts';
export { game } from './helpers.ts';

/** Decline every pending [Trigger] decision (several vanillas used as Life cards have one). */
export function declineTriggers(g: TestGame): void {
  for (let i = 0; i < 4 && dec(g)?.kind === 'trigger'; i++)
    g.act({ type: 'trigger', activate: false });
}

export {
  decline,
  dec,
  endCounter,
  expectDecision,
  hand,
  none,
  option,
  passBlock,
  payDon,
  pick,
  play,
  times,
  trash,
} from './helpers.ts';
export { canPick } from './helpers-w3s.ts';
