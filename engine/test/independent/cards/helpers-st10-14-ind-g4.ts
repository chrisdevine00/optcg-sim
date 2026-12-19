/**
 * Helpers for the independent tests of ST13-002/003/004/005/008/009/016 (group 4).
 * Public API and the shared independent helpers only.
 *
 * Scenery (stats checked against cards/data):
 *  - OP02-006 Kingdew: cost 5, 7000, vanilla.   ST22-010 Portgas.D.Ace: cost 5, 6000, vanilla.
 *  - OP01-018 Hajrudin: cost 4, 6000.            OP02-007 Thatch: cost 6, 8000.
 *  - OP01-023 Marco: cost 3, 5000.               OP01-012 Sai: cost 2, 4000.
 *  - OP02-060 Mohji: cost 1, 3000.               ST05-007 Gordon: cost 1, 3000 (the default deck filler).
 *  - OP01-006 Otama: cost 1, 0 power, [On Play] only.
 */
import { queries, type CardId, type InstanceId, type PlayerId } from '@optcg/engine';
import type { TestGame } from '../../fixtures/index.ts';
import { act, at, decision, kind } from './helpers-st37-38.ts';
import { choices } from './kit.ts';

export { lifeOf, lifeIds, up, orderFirst, chooseOption, power } from './helpers-st10-14-ind-g3.ts';

export const KING = 'OP02-006'; // cost 5
export const ACE5 = 'ST22-010'; // cost 5
export const LUFFY5 = 'ST13-015'; // cost 5
export const HAJ = 'OP01-018'; // cost 4
export const THATCH = 'OP02-007'; // cost 6
export const MARCO = 'OP01-023'; // cost 3
export const SAI = 'OP01-012'; // cost 2
export const MOHJI = 'OP02-060'; // cost 1
export const GORDON = 'ST05-007'; // cost 1

export const cardOf = (g: TestGame, i: InstanceId): CardId => queries.card(g.state, i).card;

/** Card ids (sorted) the pending `choose` offers. */
export const offeredIds = (g: TestGame): CardId[] =>
  choices(g)
    .map((i) => cardOf(g, i))
    .sort();

/** The deck of a player, top first. */
export const deckIds = (g: TestGame, p: PlayerId = 'p1'): CardId[] =>
  g.zone(p, 'deck').map((c) => c.card);

export const trashIds = (g: TestGame, p: PlayerId = 'p1'): CardId[] =>
  g.zone(p, 'trash').map((c) => c.card);

export const handIds = (g: TestGame, p: PlayerId = 'p1'): CardId[] =>
  g.zone(p, 'hand').map((c) => c.card);

/** Pick exactly this card instance in the pending `choose` (one pick, no `done`). */
export function pickInstance(g: TestGame, inst: InstanceId): void {
  act(g, { type: 'pick', choice: inst });
}

/** Pick the first offered instance of `card` in the pending `choose`; fails if it is not offered. */
export function pickCardId(g: TestGame, card: CardId): void {
  const hit = choices(g).find((i) => cardOf(g, i) === card);
  if (!hit) throw new Error(`${card} is not offered: ${offeredIds(g)}`);
  act(g, { type: 'pick', choice: hit });
}

/** Finish the pending "up to" choose with `done` only if `done` is legal. */
export function finish(g: TestGame): void {
  if (kind(g) === 'choose' && g.legal().some((a) => a.type === 'done')) act(g, { type: 'done' });
}

/** Answer yes (or no) to the pending `optional`, and only if it is one. */
export function answerOptional(g: TestGame, accept: boolean): void {
  if (kind(g) !== 'optional') throw new Error(`expected optional, got ${kind(g)}`);
  act(g, { type: 'optional', accept });
}

export const lifeInst = (g: TestGame, card: CardId, nth = 0) => at(g, 'p1', 'life', card, nth);
export { decision };
