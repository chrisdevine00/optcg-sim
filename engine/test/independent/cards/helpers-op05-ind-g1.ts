/**
 * Shared scenery for the OP-05 independent tests, group 1. Public API and the frozen fixtures only.
 *
 * Decision helpers here answer ONE kind of decision each (an `order` or a named pick). None of them
 * accepts an `optional` or picks a target as a side effect (the OP-06 lesson).
 */
import { type CardId, type InstanceId, type PlayerSpec } from '@optcg/engine';
import { act, decision, noDefence } from '../helpers.ts';
import type { TestGame } from '../../fixtures/index.ts';
import { BLUE, choiceCards, choices, LEAD, myTurn, RED, side, theirTurn, VAN } from './kit.ts';

export { BLUE, RED, LEAD, VAN, side, myTurn, theirTurn };

export const SC = {
  /** OP07-001 Monkey.D.Dragon: Red, 5000, type Revolutionary Army, only an [Activate: Main]. */
  dragon: 'OP07-001',
  /** OP05-002 Belo Betty Leader: Red/Yellow, 5000, Revolutionary Army (multicolored). */
  betty: 'OP05-002',
  /** OP01-002 Trafalgar Law Leader: Green/Red, 4 Life, not Revolutionary Army, multicolored. */
  law: 'OP01-002',
  /** ST01-001 Luffy Leader: Red, not Revolutionary Army. */
  luffy: 'ST01-001',
  /** ST02-001 Kid Leader: Green, 5000. */
  kid: 'ST02-001',
  /** OP05-012 Hack: Red, cost 3, 5000, Counter +1000, Fish-Man / Revolutionary Army. No text. */
  hack: 'OP05-012',
  /** EB05-041 Koala: Black, cost 2, 4000, Counter +1000, Revolutionary Army / Dressrosa. No text. */
  koala4: 'EB05-041',
  /** OP09-113 Morley: Yellow, cost 4, 6000, Giant / Revolutionary Army. No text. */
  morley6: 'OP09-113',
  /** OP12-083 Inazuma: Black, cost 5, 6000, Revolutionary Army. No text. */
  inazuma6: 'OP12-083',
  /** OP01-104 Speed: Purple, cost 2, 3000, "[Trigger] Play this card." (has a [Trigger]). */
  speed: 'OP01-104',
  /** OP05-009 Toh-Toh: Red, cost 1, 0 power, Counter +2000. */
  tohToh: 'OP05-009',
  /** OP05-010 Nico Robin: Red, cost 1, 2000, [On Play] only. */
  robin: 'OP05-010',
  /** EB04-032 Queen: Purple, cost 1, 1000, vanilla. */
  queen1: 'EB04-032',
  /** OP05-006 Koala: Red, cost 2, 3000. */
  koala: 'OP05-006',
  /** OP05-005 Karasu: Red, cost 4, 5000. */
  karasu: 'OP05-005',
  /** OP05-004 Emporio.Ivankov: Red, cost 4, 5000. */
  ivankov: 'OP05-004',
  /** OP05-011 Bartholomew Kuma: Red, cost 2, 2000, [Trigger] if Leader multicolored play it. */
  kuma: 'OP05-011',
  /** OP07-066 Chopper: Purple, cost 2, 0 power, [Blocker]. */
  chopper: 'OP07-066',
  /** OP01-026 Gum-Gum Fire-Fist Pistol Red Hawk: Event with [Trigger] -10000 to a Leader/Character. */
  redHawk: 'OP01-026',
} as const satisfies Record<string, CardId>;

/** My side's PlayerSpec (Red filler) and the opponent's (Blue filler, Crocodile Leader). */
export function mine(leader: CardId, spec: Partial<PlayerSpec> = {}): PlayerSpec {
  return side(leader, RED, spec);
}
export function theirs(
  spec: Partial<PlayerSpec> = {},
  leader: CardId = LEAD.crocodile,
): PlayerSpec {
  return side(leader, BLUE, spec);
}
export function mg(
  leader: CardId,
  m: Partial<PlayerSpec> = {},
  o: Partial<PlayerSpec> = {},
  oppLeader: CardId = LEAD.crocodile,
): TestGame {
  return myTurn(mine(leader, m), theirs(o, oppLeader));
}
export function og(
  leader: CardId,
  m: Partial<PlayerSpec> = {},
  o: Partial<PlayerSpec> = {},
  oppLeader: CardId = LEAD.crocodile,
): TestGame {
  return theirTurn(mine(leader, m), theirs(o, oppLeader));
}

/** Answer pending `order` decisions (and only those) with the first listed order. */
export function orderAll(g: TestGame): void {
  for (let i = 0; i < 10; i++) {
    const d = decision(g);
    if (d?.kind !== 'order') return;
    const a = g.legal().find((x) => x.type === 'order');
    if (!a) return;
    g.act(a);
  }
}

/** Pick exactly this instance in the pending `choose` (no `done`). */
export function pick(g: TestGame, instance: InstanceId): void {
  act(g, { type: 'pick', choice: instance });
}

/** Instances the pending `choose` offers, as card ids. */
export function offeredCards(g: TestGame): (CardId | null)[] {
  return choiceCards(g);
}
export { choices };

/** End the turn: the defender neither blocks nor counters first. */
export function endTurn(g: TestGame): void {
  noDefence(g);
  act(g, { type: 'endTurn' });
}

/** Card ids in a zone, sorted. */
export function sorted(g: TestGame, p: 'p1' | 'p2', z: Parameters<TestGame['zone']>[1]): string[] {
  return g
    .zone(p, z)
    .map((c) => c.card)
    .sort();
}
