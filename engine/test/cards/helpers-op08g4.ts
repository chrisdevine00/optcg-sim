/** Helpers for the OP-08 group 4 card tests (OP08-086 to OP08-117). */
import type { InstanceId, PlayerSpec } from '@optcg/engine';
import { applyOp, internals } from '../../src/testing.ts';
import type { TestGame } from '../fixtures/index.ts';
import { endCounter, expectDecision, game, passBlock, PLAIN_BLUE, PURPLE, V } from './helpers.ts';

export { mk } from './helpers-op15g1.ts';
export { activate, canPick, offeredAb } from './helpers-w3s.ts';
export { ids } from './helpers-op14g4.ts';
export { PLAIN_BLUE, PURPLE, V };

/** {Animal Kingdom Pirates} Leader (ST04-001 Kaido, only an [Activate: Main]). */
export const AKP_LEADER = 'ST04-001';
/** {Big Mom Pirates} Leader (ST07-001 Charlotte Linlin). */
export const BMP_LEADER = 'ST07-001';
/** Red Leader {Straw Hat Crew}. */
export const RED_LEADER = 'ST01-001';
/** A Character with a [Trigger] (cost 2, Monet) and a plain one (cost 1). */
export const TRIG_CARD = 'OP01-082';
/** A card with no [Trigger] in the hand. */
export const PLAIN_CARD = V.c1;

/** Add `amount` to the current cost of `target` for this turn (the base cost is unchanged). */
export function shiftCost(g: TestGame, target: InstanceId, amount: number): void {
  g.state = applyOp(g.state, {
    op: 'modifier',
    mod: {
      kind: 'cost',
      target,
      amount,
      duration: { kind: 'thisTurn', turn: internals(g.state).turn },
      controller: 'p1',
    },
  }).state;
}

/** The current cost of a card. */
export const costOf = (g: TestGame, id: InstanceId): number | null => g.card(id).cost;

/**
 * p2 (turn 4) attacks p1's Leader with `attacker` (beside `p2chars`), nobody blocks, and p1
 * activates `ability` of `card` (in hand, 4 DON!! available): the Counter step of the battle.
 */
export function counterGame(
  card: string,
  p1: Partial<PlayerSpec> & { leader: PlayerSpec['leader'] },
  p2chars: string[] = [],
  attacker: string = V.c5,
  ability = 'counter',
): TestGame {
  const g = game(
    { hand: [card], costArea: { active: 4, rested: 0 }, life: [PURPLE, PURPLE, PURPLE], ...p1 },
    { leader: PLAIN_BLUE, characters: [attacker, ...p2chars] },
    { turn: 4, activePlayer: 'p2' },
  );
  g.act({ type: 'attack', attacker: g.find('p2', 'characters', attacker), target: g.leader('p1') });
  if (g.legal().some((a) => a.type === 'block')) g.act({ type: 'block', blocker: null });
  g.act({ type: 'activate', card: g.find('p1', 'hand', card), ability });
  return g;
}

/**
 * p2 attacks p1's Leader with a 9000 Character (beside `p2chars`), nobody blocks or counters, and
 * p1's top Life card `top` is revealed: the [Trigger] decision of `top` is pending.
 */
export function triggerGame(
  top: string,
  p1: Partial<PlayerSpec> = {},
  p2chars: string[] = [],
): TestGame {
  const g = game(
    { leader: RED_LEADER, life: [top, PURPLE], ...p1 },
    { leader: PLAIN_BLUE, characters: [V.c7, ...p2chars] },
    { turn: 4, activePlayer: 'p2' },
  );
  g.act({ type: 'attack', attacker: g.find('p2', 'characters', V.c7), target: g.leader('p1') });
  if (g.legal().some((a) => a.type === 'optional')) g.act({ type: 'optional', accept: false });
  passBlock(g);
  endCounter(g);
  expectDecision(g, 'trigger', 'p1');
  return g;
}
