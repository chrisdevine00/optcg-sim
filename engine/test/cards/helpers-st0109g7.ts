/**
 * Helpers for the ST-01-09 group 7 card tests (the block 1 promos P-017 to P-039). Both Leaders are
 * [ST03-001 Crocodile] with its text stripped (see helpers-st0109g2.ts), so a test never depends on
 * a Leader script. Characters are the vanillas of `V` (attributes: c1 Slash, c2 Strike, c3 Slash,
 * c4 Ranged, c5 Ranged, c6 Special, c7 Strike).
 */
import type { InstanceId, PlayerId } from '@optcg/engine';
import { applyOp } from '../../src/testing.ts';
import type { TestGame } from '../fixtures/index.ts';

export {
  accept,
  activate,
  canPick,
  dec,
  decline,
  don,
  endCounter,
  expectDecision,
  hand,
  mk,
  none,
  offeredAb,
  option,
  passBlock,
  pick,
  play,
  rested,
  trash,
  trigG,
  V,
} from './helpers-st0109g2.ts';
export { finishBattle } from './helpers-w4sb.ts';
export { cardsOf } from './helpers-luffyace.ts';
export { koBy } from './helpers-w3s.ts';
export { koedInBattle, plant } from './helpers-op15g2.ts';

/** p2's turn (turn 4). */
export const OPP = { turn: 4, activePlayer: 'p2' } as const;

/** The instance of `card` on `p`'s field (Characters). */
export const ch = (g: TestGame, p: PlayerId, card: string, nth = 0): InstanceId =>
  g.find(p, 'characters', card, nth);

/** Change `target`'s cost by `n` for the turn (an effect of `by`), as another card's effect would. */
export function addCost(
  g: TestGame,
  target: InstanceId,
  n: number,
  by: PlayerId = 'p2',
  turn = 3,
): void {
  g.state = applyOp(g.state, {
    op: 'modifier',
    mod: { kind: 'cost', target, amount: n, duration: { kind: 'thisTurn', turn }, controller: by },
  }).state;
}

/** Change `target`'s power by `n` for the turn. */
export function addPower(
  g: TestGame,
  target: InstanceId,
  n: number,
  by: PlayerId = 'p2',
  turn = 3,
): void {
  g.state = applyOp(g.state, {
    op: 'modifier',
    mod: { kind: 'power', target, amount: n, duration: { kind: 'thisTurn', turn }, controller: by },
  }).state;
}

/** K.O. `id` as an effect of `by`. */
export function koNow(g: TestGame, id: InstanceId, by: PlayerId = 'p2'): void {
  g.state = applyOp(g.state, { op: 'ko', card: id, by }).state;
}
