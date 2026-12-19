/**
 * Shared scenery for the OP-03 independent tests, group 2 (OP03-017 .. OP03-039).
 * Public API, frozen fixtures and the shared kit only. Stats are noted next to each constant.
 */
import { queries, type InstanceId, type PlayerId } from '@optcg/engine';
import type { TestGame } from '../../fixtures/index.ts';
import { act, decision } from '../helpers.ts';
import { kind, choices } from './kit.ts';
import { at, pos, type Side } from './helpers-st37-38.ts';

export * from './helpers-op04-ind-g2.ts';
export { pos, at, type Side };

/** Leaders as scenery. */
export const LD3 = {
  /** OP03-001 Portgas.D.Ace: Red, 5000, 5 Life, {Whitebeard Pirates}. Fires only when it attacks or is attacked. */
  ace: 'OP03-001',
  /** OP02-001 Edward.Newgate: Red, 6000, 6 Life, {The Four Emperors}/{Whitebeard Pirates}. [End of Your Turn] only. */
  newgate: 'OP02-001',
  /** ST01-001 Monkey.D.Luffy: Red, 5000, {Straw Hat Crew}/{Supernovas}. Not Whitebeard, not East Blue. */
  luffy: 'ST01-001',
  /** OP03-021 Kuro: Green, 5000, 5 Life, {East Blue}/{Black Cat Pirates}. Only an [Activate:Main]. */
  kuro: 'OP03-021',
  /** OP03-040 Nami: Blue, 5000, 5 Life, {East Blue}. Fires only when its attack deals damage. */
  nami: 'OP03-040',
  /** ST02-001 Kid: Green, 5000, {Kid Pirates}/{Supernovas}. Not East Blue. */
  kid: 'ST02-001',
} as const;

/** Vanilla {East Blue} Characters (empty text, no [Trigger]). */
export const EB = {
  /** OP03-023 Alvida: Green, cost 1, 3000, Counter +1000, {East Blue}/{Alvida Pirates}, Strike. */
  c1: 'OP03-023',
  /** OP03-046 Genzo: Blue, cost 2, 4000, Counter +1000, {East Blue}, Wisdom. */
  c2: 'OP03-046',
  /** OP12-035 Morgan: Green, cost 3, 5000, Counter +1000, {Navy}/{East Blue}, Slash. */
  c3: 'OP12-035',
  /** EB05-058 Bell-mere: Yellow, cost 4, 6000, Counter +1000, {Former Navy}/{East Blue}, Ranged. */
  c4: 'EB05-058',
  /** EB05-015 Tashigi: Green, cost 5, 7000, Counter +1000, {Navy}/{East Blue}, Slash. */
  c5: 'EB05-015',
  /** OP04-023 Kuro: Green, cost 6, 8000, Counter +1000, {East Blue}/{Black Cat Pirates}, Slash. A [Kuro] Character. */
  kuro6: 'OP04-023',
  /** OP17-035 Roronoa Zoro: Green, cost 7, 8000, Counter +2000, {East Blue}/{Straw Hat Crew}, Slash. */
  c7: 'OP17-035',
} as const;

/** Vanilla scenery with other attributes. */
export const AT = {
  /** OP02-003 Atmos: Red, cost 4, 6000, {Whitebeard Pirates}, Slash. */
  slash6: 'OP02-003',
  /** OP12-005 Shiki: Red, cost 8, 10000, Slash. */
  slash10: 'OP12-005',
  /** OP01-012 Sai: Red, cost 2, 4000, Slash. */
  slash4: 'OP01-012',
  /** OP02-006 Kingdew: Red, cost 5, 7000, Strike. */
  strike7: 'OP02-006',
  /** OP01-018 Hajrudin: Red, cost 4, 6000, Strike. */
  strike6: 'OP01-018',
  /** OP02-007 Thatch: Red, cost 6, 8000, Wisdom. */
  wis8: 'OP02-007',
} as const;

/** Plain opposing bodies by cost, all vanilla, none {East Blue}. */
export const OPP = {
  c1: 'P-015',
  c2: 'OP01-012',
  c3: 'OP01-023',
  c4: 'OP01-018',
  c5: 'OP02-006',
  c6: 'OP02-007',
  c7: 'OP02-020',
} as const;

/** OP01-104 Speed: Purple, cost 2, 3000, no text, "[Trigger] Play this card." */
export const SPEED = 'OP01-104';

export const restedC = (card: string) => ({ card, rested: true });

export const handOf = (g: TestGame, p: PlayerId = 'p1') =>
  g.zone(p, 'hand').map((c) => c.card as string);
export const charsOf = (g: TestGame, p: PlayerId = 'p1') =>
  g.zone(p, 'characters').map((c) => c.card as string);
export const trashOf = (g: TestGame, p: PlayerId = 'p1') =>
  g.zone(p, 'trash').map((c) => c.card as string);
export const deckOf = (g: TestGame, p: PlayerId = 'p1') =>
  g.zone(p, 'deck').map((c) => c.card as string);
export const donOf = (g: TestGame, p: PlayerId) => {
  const d = queries.don(g.state, p);
  return { active: d.active, rested: d.rested };
};
export const isRest = (g: TestGame, p: PlayerId, card: string, nth = 0) =>
  g.card(g.find(p, 'characters', card, nth)).rested;

/** Card ids the pending `choose` offers, sorted. */
export function offeredCards(g: TestGame): string[] {
  return choices(g)
    .map((i: InstanceId) => g.card(i).card as string)
    .sort();
}

/** Labels of the options of the pending choose decision. */
export const optionLabels = (g: TestGame): string[] =>
  decision(g)?.options?.map((o) => o.label) ?? [];

/** True when the pending decision is a Main Phase decision of `p`. */
export const inMain = (g: TestGame, p: PlayerId = 'p1') => {
  const d = decision(g);
  return d?.kind === 'main' && d.player === p;
};

/** p2 (active) swings `atk` at p1's Leader; stops at the Block Step. */
export function p2Swing(g: TestGame, atk: string): void {
  act(g, { type: 'attack', attacker: at(g, 'p2', 'characters', atk), target: g.leader('p1') });
}

export { kind };
