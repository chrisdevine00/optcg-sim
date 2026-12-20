/**
 * Helpers for the independent tests of the ST-01-09 group 7 cards (block 1 promos P-017 to P-039).
 * Public API and frozen fixtures only.
 */
import { type InstanceId } from '@optcg/engine';
import { don, isLegal, result, takeMost, TRIGGER_SPEED } from '../helpers.ts';
import type { TestGame } from '../../fixtures/index.ts';
import { act, at, atMain, kind, pos, VN } from './helpers-st37-38.ts';

export * from './helpers-st37-38.ts';
export { don, isLegal, result, takeMost, TRIGGER_SPEED };
export { lightning } from './op18/kit-c.ts';

/** Scenery attackers and defenders. Attribute matters for P-025. */
export const AT = {
  /** OP02-006 Kingdew: Red, cost 5, 7000, Strike (not Special), vanilla. */
  strike7000: 'OP02-006',
  /** OP02-039 Franky: Green, cost 5, 7000, Special, vanilla. */
  special7000: 'OP02-039',
  /** OP01-023 Marco: Red, cost 3, 5000, Special, vanilla. */
  special5000: 'OP01-023',
  /** OP02-007 Thatch: Red, cost 6, 8000, Wisdom, vanilla. */
  wisdom8000: 'OP02-007',
  /** ST05-007 Gordon: Purple, cost 1, 3000, Wisdom, {FILM}, vanilla. */
  film3000: 'ST05-007',
  /** OP02-033 Jinbe: Green, cost 2, 4000, Strike, {FILM}, vanilla. */
  film4000: 'OP02-033',
} as const;

/** Vanilla scenery by cost (also the power in thousands + 2 for c2..): see helpers-st37-38 VN. */
export const COST = {
  /** OP02-060 Mohji: cost 1, 3000. */
  c1: VN.mohji,
  /** ST06-009 Fullbody: cost 2, 4000. */
  c2: VN.c2,
  /** OP01-023 Marco: cost 3, 5000. */
  c3: VN.c3,
  /** OP01-018 Hajrudin: cost 4, 6000. */
  c4: VN.c4,
  /** OP02-006 Kingdew: cost 5, 7000. */
  c5: VN.c5,
} as const;

/** ST06-008 Hina: Black, cost 3. [On Play] give up to 1 opponent Character -4 cost this turn. */
export const HINA = 'ST06-008';

/** The first instance of each listed card in a zone. */
export const inst = (
  g: TestGame,
  p: 'p1' | 'p2',
  zone: Parameters<TestGame['zone']>[1],
  card: string,
): InstanceId => at(g, p, zone, card);

/** The current cost of a card instance (null for none). */
export const costOf = (g: TestGame, i: InstanceId): number | null => g.card(i).cost;

/**
 * p1 (active) attacks p2's Leader with `attacker`; stops at the first decision this causes (an
 * effect choice, or the Block Step).
 */
export function attackLeader(g: TestGame, attacker: InstanceId): void {
  act(g, { type: 'attack', attacker, target: g.leader('p2') });
}

/** p2 (active, turn 4) attacks p1's `target`; stops at the first decision. */
export function p2Attacks(g: TestGame, attacker: InstanceId, target: InstanceId): void {
  act(g, { type: 'attack', attacker, target });
}

export { atMain, kind, pos };
