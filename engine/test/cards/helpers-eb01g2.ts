/**
 * Helpers for the EB-01 group 2 card tests. Constants are vanillas or cards whose text is inert
 * where a test puts them.
 */
import type { InstanceId } from '@optcg/engine';
import type { TestGame } from '../fixtures/index.ts';
import { game, PLAIN_BLUE, V } from './helpers.ts';

export { mk, boost } from './helpers-op15g1.ts';
export { costMod, cardsIn, canPick } from './helpers-eb03g2.ts';
export { activate, offeredAb, pickable } from './helpers-w3s.ts';
export { finishBattle } from './helpers-w4sb.ts';

/** Leaders: {Water Seven} (Iceburg), {Baroque Works} (Crocodile), {Impel Down} (Buggy), none of those (Luffy). */
export const WS_LEADER = 'OP03-058';
export const BW_LEADER = 'ST03-001';
export const ID_LEADER = 'OP16-041';
export const RED_LEADER = 'ST01-001';
/** Vanillas. */
export const WS5 = 'OP18-073'; // {Water Seven}{Navy}, cost 5
export const BW4 = 'ST38-014'; // {Baroque Works}, cost 4
export const CP2 = 'OP03-084';
export const CP3 = 'OP03-087';
export const CP4 = 'OP03-082';
export const CP5 = 'OP03-085';
export const DR3 = 'OP10-054'; // {Dressrosa}, cost 3
export const ENEL7 = 'OP05-100'; // cost 7
export const ENEL10 = 'EB02-052'; // cost 10
export { V, PLAIN_BLUE };

/** p2 (turn 4) attacks p1's Leader with its first Character. */
export function attacked(
  p1: Parameters<typeof game>[0],
  p2chars: string[] = [V.c4],
  p2: Partial<Parameters<typeof game>[1]> = {},
): TestGame {
  const g = game(
    p1,
    { leader: PLAIN_BLUE, characters: p2chars, ...p2 },
    { turn: 4, activePlayer: 'p2' },
  );
  g.act({
    type: 'attack',
    attacker: g.find('p2', 'characters', p2chars[0]!),
    target: g.leader('p1'),
  });
  return g;
}
export const idOf = (
  g: TestGame,
  p: 'p1' | 'p2',
  z: Parameters<TestGame['zone']>[1],
  c: string,
  nth = 0,
): InstanceId => g.find(p, z, c, nth);

/** True when the deciding player may attack `target` with `attacker`. */
export const canAttack = (g: TestGame, attacker: InstanceId, target: InstanceId): boolean =>
  g.isLegal({ type: 'attack', attacker, target, player: g.decider });
