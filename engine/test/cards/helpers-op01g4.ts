/**
 * Constants and helpers for the OP-01 group 4 card tests (OP01-074 to OP01-096). The Leaders have
 * only an [Activate: Main], so no automatic effect runs; the stand-in cards are stripped with
 * `inert` where their own script would otherwise run.
 */
import type { PlayerSpec } from '@optcg/engine';
import { applyOp } from '../../src/testing.ts';
import type { TestGame } from '../fixtures/index.ts';

import { V, PLAIN_BLUE } from './helpers.ts';
import { inert as stripEach } from './helpers-op01g2.ts';
import { RED_LEADER } from './helpers-op15g1.ts';

export { V, PLAIN_BLUE, RED_LEADER };
export {
  attackLeader,
  canPick,
  choose,
  counterVs,
  finishBattle,
  finishOrder,
  cardsOf,
  mk,
  restedCard,
  triggerVs,
  useCounter,
} from './helpers-op01g2.ts';
export { koedInBattle, canBlockWith } from './helpers-op15g2.ts';
export { p2Attacks } from './helpers-w4sb.ts';

/** ST03-001 Crocodile: Blue Leader with the types {Baroque Works} and {The Seven Warlords of the Sea}. */
export const BW_L = 'ST03-001';
/** ST04-001 Kaido: Purple Leader with the type {Animal Kingdom Pirates}. */
export const AKP_L = 'ST04-001';
/** A Leader with neither type. */
export const OTHER_L = RED_LEADER;
/** {Baroque Works} Characters: cost 1 (OP05-075), cost 3 (EB01-034, [Blocker]), cost 4 (OP07-040). Strip them with `inert`. */
export const BW = { c1: 'OP05-075', c3: 'EB01-034', c4: 'OP07-040' } as const;
/** OP02-063: types {Impel Down} and {Former Baroque Works}: not the exact type {Baroque Works}. */
export const FORMER_BW = 'OP02-063';
/** A {Baroque Works} Event (OP04-074, cost 1) and a non-{Baroque Works} Event (OP01-026). Strip them with `inert`. */
export const BW_EVENT = 'OP04-074';
export const PLAIN_EVENT = 'OP01-026';
/** [Pacifista] (OP01-075). */
export const PACIFISTA = 'OP01-075';

/** p1's Character `card` is K.O.'d by p2's effect (no battle). */
export function koByEffect(g: TestGame, card: string): void {
  g.state = applyOp(g.state, { op: 'ko', card: g.find('p1', 'characters', card), by: 'p2' }).state;
}

export type Spec = Partial<PlayerSpec>;

/** Strip the text of those of `cards` that are in the game (a card that is not in the game is skipped). */
export function inert(g: TestGame, ...cards: string[]): void {
  const inGame = new Set(
    Object.keys((g.state as unknown as { defs: Record<string, unknown> }).defs),
  );
  stripEach(g, ...cards.filter((c) => inGame.has(c)));
}
