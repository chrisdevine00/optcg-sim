/**
 * Constants and helpers for the OP-05 group 2 card tests (OP05-028 to OP05-057). Every card named
 * below is a vanilla, or a card whose text is inert where the test puts it.
 */
import type { InstanceId } from '@optcg/engine';
import type { TestGame } from '../fixtures/index.ts';
import { dec, pick } from './helpers.ts';

export {
  game,
  V,
  BLUE,
  PURPLE,
  PLAIN_BLUE,
  accept,
  decline,
  expectDecision,
  none,
  option,
} from './helpers.ts';
export { hand, trash, don, play, passBlock, endCounter, dec, pick } from './helpers.ts';
export { mk, rested, OPP, attackLeader, shrink } from './helpers-a09g1.ts';
export { at, choices, isRested } from './helpers-op12g1.ts';
export { activate, offeredAb, canPick, pickable, koBy } from './helpers-w3s.ts';
export { finishBattle, p2Attacks } from './helpers-w4sb.ts';
export { plantOpponentEffect, counterStep, damageWithP2, RGL } from './helpers-rgl-penel.ts';
export { settle } from './helpers-op14g4.ts';

/** {Donquixote Pirates} vanillas: cost 2 / 4000 (Yellow), cost 3 / 5000 (Yellow), cost 2 / 3000 (Blue). */
export const DP = { c2: 'OP12-111', c3: 'OP12-110', c2b: 'OP01-082' } as const;
/** A multicolor Leader (Blue/Black) whose text (Activate / When Attacking only) is inert unless used. */
export const MULTI = 'OP05-041';
/** An Event with no script (cost 3, Draw 2) and a Character with a [Trigger] cost 2. */
export const EVENT = 'OP03-056';

/** Pick `ids` if a pick decision is open (a lone candidate may be taken without asking). */
export function pickIf(g: TestGame, ids: InstanceId[]): void {
  if (dec(g)?.kind === 'choose') pick(g, ids);
}

/** Card ids of a zone, in order. */
export const cardsIn = (
  g: TestGame,
  p: 'p1' | 'p2',
  zone: Parameters<TestGame['zone']>[1],
): string[] => g.zone(p, zone).map((c) => c.card);
