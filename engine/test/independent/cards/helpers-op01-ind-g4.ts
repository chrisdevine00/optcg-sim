/**
 * Helpers for the independent tests of OP-01 group 4 (OP01-074 to OP01-096). Public API, frozen
 * fixtures and the shared helpers only. Scenery stats are noted next to each constant.
 */
import { queries, type InstanceId } from '@optcg/engine';
import type { TestGame } from '../../fixtures/index.ts';
import { act, at, choices, decision, kind, pos, VN } from './helpers-op01-ind-g3.ts';

export * from './helpers-op01-ind-g3.ts';

/** Leaders used as scenery. */
export const L4 = {
  /** ST03-001 Crocodile: Blue, 5000, 5 Life, {Baroque Works}/{The Seven Warlords of the Sea}. Only an [Activate: Main]. */
  croc: 'ST03-001',
  /** ST04-001 Kaido: Purple, 5000, 5 Life, {Animal Kingdom Pirates}/{The Four Emperors}. Only an [Activate: Main]. */
  kaido: 'ST04-001',
  /** ST01-001 Luffy: Red, 5000, 5 Life, {Straw Hat Crew}/{Supernovas}: neither Baroque Works, Seven Warlords nor Animal Kingdom Pirates. */
  luffy: 'ST01-001',
} as const;

/** Scenery cards. */
export const S4 = {
  /** OP01-026 Gum-Gum Fire-Fist Pistol Red Hawk: Red Event, {Straw Hat Crew}/{Supernovas}: an Event that is not {Baroque Works}. */
  otherEvent: 'OP01-026',
  /** ST38-014 Mr.9: Black, cost 4, 6000, {Baroque Works}. Vanilla. A {Baroque Works} Character with cost 4. */
  bw4: 'ST38-014',
  /** ST38-002 Ms. Wednesday: Blue, cost 5, 6000, {Baroque Works}. Vanilla. */
  bw5: 'ST38-002',
  /** OP01-070 Dracule Mihawk: Blue, cost 9. [On Play] place up to 1 Character with cost 7 or less at the bottom of the owner's deck (not a K.O.). */
  mihawk: 'OP01-070',
  /** ST03-002 Edward Weevil: Blue, cost 3, 5000, {The Seven Warlords of the Sea}. Vanilla. */
  weevil: 'ST03-002',
} as const;

/** The OP-01 group 4 cards by role. */
export const C4 = {
  kuma: 'OP01-074',
  pacifista: 'OP01-075',
  perona: 'OP01-077',
  hancock: 'OP01-078',
  sunday: 'OP01-079',
  zala: 'OP01-080',
  monet: 'OP01-082',
  mr1: 'OP01-083',
  mr2: 'OP01-084',
  mr3: 'OP01-085',
  overheat: 'OP01-086',
  agents: 'OP01-087',
  spada: 'OP01-088',
  cutlass: 'OP01-089',
  bwEvent: 'OP01-090',
  ulti: 'OP01-093',
  kaido: 'OP01-094',
  kyoshirou: 'OP01-095',
  king: 'OP01-096',
} as const;

export const times4 = (n: number, card: string): string[] => Array.from({ length: n }, () => card);

/** A deck whose first cards are `top`, padded with a filler so the deck has `total` cards. */
export const deckOf = (top: string[], total = 12, filler: string = VN.c1): string[] => [
  ...top,
  ...Array.from({ length: Math.max(0, total - top.length) }, () => filler),
];

/** Answer the top-or-bottom question of a "place at the top or bottom" effect. */
export function placeAt(g: TestGame, where: 'top' | 'bottom'): void {
  act(g, { type: 'pick', choice: { option: where } });
}

/** Answer every pending `order` decision with the first card offered (the order is not under test). */
export function orderAny(g: TestGame): void {
  for (let i = 0; i < 12 && decision(g)?.kind === 'order'; i++) {
    g.act(g.legal().find((a) => a.type === 'order')!);
  }
}

/** Card ids of a zone, in zone order (top of the deck first). */
export function order(
  g: TestGame,
  p: 'p1' | 'p2',
  zone: Parameters<TestGame['zone']>[1],
): string[] {
  return g.zone(p, zone).map((c) => c.card);
}

export const power = (g: TestGame, i: InstanceId) => g.power(i);
export const restedDon = (g: TestGame, p: 'p1' | 'p2') => queries.don(g.state, p).rested;
export const activeDonOf = (g: TestGame, p: 'p1' | 'p2') => queries.don(g.state, p).active;
export const donDeckOf = (g: TestGame, p: 'p1' | 'p2') => queries.don(g.state, p).deck;

/** Does the pending `choose` offer exactly these cards of `p`'s zone (instances), ignoring order? */
export const offersOnly = (g: TestGame, ids: InstanceId[]): boolean =>
  kind(g) === 'choose' &&
  JSON.stringify([...choices(g)].sort()) === JSON.stringify([...ids].sort());

export { act, at, pos };

/** Answer a "how many (0 to N)" mode pick (an `{ option: '<n>' }` pick). */
export function pickNumber(g: TestGame, n: number): void {
  act(g, { type: 'pick', choice: { option: String(n) } });
}
