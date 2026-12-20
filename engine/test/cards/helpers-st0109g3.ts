/**
 * Helpers for the ST-01 to ST-09 group 3 card tests (ST04 and ST05 cards). Leaders: OP01-060
 * [Doflamingo] has no {Animal Kingdom Pirates} or {FILM} type and no script; ST04-001 [Kaido] is the
 * {Animal Kingdom Pirates} Leader.
 */
import type { PlayerSpec } from '@optcg/engine';
import type { TestGame } from '../fixtures/index.ts';
import { dec, endCounter, game, passBlock, PLAIN_BLUE } from './helpers.ts';

export {
  accept,
  decline,
  don,
  expectDecision,
  hand,
  none,
  payDon,
  pick,
  play,
  trash,
  V,
} from './helpers.ts';
export { canPick, pickable } from './helpers-w3s.ts';

export const NEUTRAL_LEADER = 'OP01-060';
export const AKP_LEADER = 'ST04-001';
/** {FILM} vanillas: ST05-007 cost 1 / 3000. */
export const FILM1 = 'ST05-007';

export const ca = (active: number, rested = 0) => ({ active, rested });

/** p1 over a neutral Leader with 10 active DON!!, p2 over a plain Blue Leader. */
export function mk(
  p1: Partial<PlayerSpec> = {},
  p2: Partial<PlayerSpec> = {},
  extra: Parameters<typeof game>[2] = {},
): TestGame {
  return game(
    { leader: NEUTRAL_LEADER, costArea: ca(10), ...p1 },
    { leader: PLAIN_BLUE, ...p2 },
    extra,
  );
}

/** Pass the block and counter steps if open and decline any [Trigger]. */
export function finishBattle(g: TestGame): void {
  if (dec(g)?.kind === 'block') passBlock(g);
  if (dec(g)?.kind === 'counter') endCounter(g);
  while (dec(g)?.kind === 'trigger') g.act({ type: 'trigger', activate: false });
}

/** p1's Character attacks p2's Leader. */
export function attack(g: TestGame, attacker: string): void {
  g.act({ type: 'attack', attacker, target: g.leader('p2') });
}

/** p2 attacks p1's Leader with a cost-4 Character; p1 holds `hand` and has `active` DON!!. Stops at the Block Step. */
export function p2Attacks(
  p1: Partial<PlayerSpec> = {},
  p2: Partial<PlayerSpec> = {},
  attacker = 'OP01-103',
): TestGame {
  const g = game(
    { leader: NEUTRAL_LEADER, costArea: ca(10), ...p1 },
    { leader: PLAIN_BLUE, characters: [attacker], ...p2 },
    { turn: 4, activePlayer: 'p2' },
  );
  g.act({ type: 'attack', attacker: g.find('p2', 'characters', attacker), target: g.leader('p1') });
  return g;
}

/** Pass the Block Step and the Counter Step of p1's defence (declining nothing is asked first). */
export function toLife(g: TestGame): void {
  if (dec(g)?.kind === 'block') passBlock(g);
  if (dec(g)?.kind === 'counter') endCounter(g);
}

/** Activate `ability` of `card` (a Leader id or a card instance already looked up) and accept any "you may" cost. */
export function use(g: TestGame, instance: string, ability: string): void {
  g.act({ type: 'activate', card: instance, ability });
  if (dec(g)?.kind === 'optional') g.act({ type: 'optional', accept: true });
}

/** Whether `ability` of `instance` is legal for p1 right now. */
export const canUse = (g: TestGame, instance: string, ability: string): boolean =>
  g.isLegal({ type: 'activate', card: instance, ability, player: 'p1' });

export const FILM_LEADER = 'ST05-001';

/** Answer every pending "order the rest" decision with its first legal order. */
export function finishOrder(g: TestGame): void {
  while (dec(g)?.kind === 'order') g.act(g.legal().find((a) => a.type === 'order')!);
}
