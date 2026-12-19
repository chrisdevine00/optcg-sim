/**
 * Constants and helpers for the OP-08 group 2 card tests (OP08-014 to OP08-046). Every Leader and
 * vanilla named here has no script (or an inert [Activate: Main]) where the tests put it.
 */
import type { InstanceId, PlayerSpec } from '@optcg/engine';
import { dec, expectDecision, game, PLAIN_BLUE, pick, V } from './helpers.ts';
import type { TestGame } from '../fixtures/index.ts';

export { V, PLAIN_BLUE };
export { attackLeader, canPick, finishBattle, rested } from './helpers-a09g1.ts';
export { activate, offeredAb } from './helpers-w3s.ts';
export { candidates } from './helpers-a10g1.ts';
export { finishOrder } from './helpers-luffyace.ts';

/** Leaders: Red ST01-001 (Straw Hat Crew), {Minks} OP08-021, [Tony Tony.Chopper] OP08-001, {Kuja Pirates} OP07-038. */
export const RED = 'ST01-001';
export const MINKS_L = 'OP08-021';
export const CHOPPER_L = 'OP08-001';
export const KUJA_L = 'OP07-038';
/** {Minks}: cost 1 / 3000 vanilla and [Concelot] (cost 3 / 4000, only a [When Attacking]). */
export const M1 = 'ST02-012';
export const M3 = 'OP08-024';
/** {Whitebeard Pirates} vanillas: cost 3 / 5000 and cost 4 / 6000. */
export const WB3 = 'OP03-007';
export const WB4 = 'OP02-003';
/** An Event with no script of its own in these tests. */
export const EVENT = 'OP03-056';

/** p1 with 10 active DON!! and `leader`; p2 with a plain Leader. */
export function mk(
  leader: string,
  p1: Partial<PlayerSpec> = {},
  p2: Partial<PlayerSpec> = {},
  extra: Parameters<typeof game>[2] = {},
): TestGame {
  return game(
    { leader, costArea: { active: 10, rested: 0 }, ...p1 },
    { leader: PLAIN_BLUE, ...p2 },
    extra,
  );
}

/** Pick one card (by its instance) and finish. */
export const choose = (g: TestGame, id: InstanceId): void => pick(g, [id]);

/** The kind of the open decision, or null. */
export const kind = (g: TestGame): string | undefined => dec(g)?.kind;

const PURPLE = 'ST05-007';

/** p2 (turn 4) attacks p1's Leader with a 7000 Character; block passed; the counter step is open. */
export function counterStep(
  p1: Partial<PlayerSpec> = {},
  p2chars: NonNullable<PlayerSpec['characters']> = [],
  leader: string = RED,
): TestGame {
  const g = game(
    { leader, life: [PURPLE, PURPLE, PURPLE], costArea: { active: 10, rested: 0 }, ...p1 },
    { leader: PLAIN_BLUE, characters: [V.c7, ...p2chars] },
    { turn: 4, activePlayer: 'p2' },
  );
  g.act({ type: 'attack', attacker: g.find('p2', 'characters', V.c7), target: g.leader('p1') });
  if (g.legal().some((a) => a.type === 'block' && a.blocker === null))
    g.act({ type: 'block', blocker: null });
  expectDecision(g, 'counter', 'p1');
  return g;
}

/** [Trigger] position: p2 attacks p1's Leader, top Life `top`; the Trigger decision is open. */
export function trigStep(
  top: string,
  p1: Partial<PlayerSpec> = {},
  p2chars: NonNullable<PlayerSpec['characters']> = [],
  leader: string = RED,
): TestGame {
  const g = counterStep({ life: [top, PURPLE, PURPLE], ...p1 }, p2chars, leader);
  g.act({ type: 'endCounter' });
  expectDecision(g, 'trigger', 'p1');
  return g;
}

/** Use the [Counter] of `card` from p1's hand. */
export function useCounter(g: TestGame, card: string): void {
  g.act({ type: 'activate', card: g.find('p1', 'hand', card), ability: 'counter' });
}
