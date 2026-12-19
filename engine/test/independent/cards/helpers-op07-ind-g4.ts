/**
 * Fixtures for the OP-07 group 4 independent tests. Public API and card data only.
 */
import type { PlayerSpec } from '@optcg/engine';
import { fill } from '../helpers.ts';
import { myTurn, side, theirTurn, VAN } from './kit.ts';
import type { TestGame } from '../../fixtures/index.ts';

export const LD = {
  /** OP07-079 Rob Lucci: Black Leader, 5000, 5 Life, type CP0. */
  lucci: 'OP07-079',
  /** OP07-097 Vegapunk: Yellow Leader, 5000, types Scientist / Egghead. */
  vegapunk: 'OP07-097',
} as const;

/** Cards of this group used as scenery (stats from cards/data). */
export const C = {
  hattori: 'OP07-088',
  luffy91: 'OP07-091',
  joseph: 'OP07-092',
  lucciChar: 'OP07-093',
  shave: 'OP07-094',
  ironBody: 'OP07-095',
  atlas: 'OP07-098',
  edison: 'OP07-100',
  shaka: 'OP07-101',
  jinbe: 'OP07-102',
  chopper: 'OP07-103',
  pythagoras: 'OP07-105',
  fuza: 'OP07-106',
  franky: 'OP07-107',
  luffy109: 'OP07-109',
  york: 'OP07-110',
  lilith: 'OP07-111',
  lucy: 'OP07-112',
  zoro: 'OP07-113',
  brilliant: 'OP07-114',
  requasar: 'OP07-115',
  blaze: 'OP07-116',
  egghead: 'OP07-117',
  sabo: 'OP07-118',
  ace: 'OP07-119',
} as const;

/** Vanilla {Egghead} Characters: OP07-103 Chopper (2, 3000), OP07-107 Franky (4, 5000), OP07-113 Zoro (5, 6000), OP07-102 Jinbe (5, 6000). Trigger-only text. */
export const EGG = {
  chopper: C.chopper,
  franky: C.franky,
  zoro: C.zoro,
  jinbe: C.jinbe,
} as const;

/** Black CP0 Characters with an [On Play]: only useful in trash. */
export const CPCARD = C.hattori;

export const BLK = VAN.sunny; // filler

export function mine(
  p1: Partial<PlayerSpec> = {},
  p2: Partial<PlayerSpec> = {},
  leader: string = LD.lucci,
  opp: string = 'ST01-001',
): TestGame {
  return myTurn(side(leader, BLK, p1), side(opp, VAN.mohji, p2));
}
export function theirs(
  p1: Partial<PlayerSpec> = {},
  p2: Partial<PlayerSpec> = {},
  leader: string = LD.lucci,
  opp: string = 'ST01-001',
): TestGame {
  return theirTurn(side(leader, BLK, p1), side(opp, VAN.mohji, p2));
}
export { fill };

import { queries } from '@optcg/engine';

/** Answer every pending `order` decision, picking by label in the order given (the rest in listed order). */
export function orderBy(g: TestGame, labels: string[] = []): void {
  for (let i = 0; i < 20; i++) {
    const d = queries.decision(g.state);
    if (d?.kind !== 'order' || !d.options) return;
    const want = labels.length ? d.options.find((o) => o.label === labels[0]) : undefined;
    if (want) labels = labels.slice(1);
    g.act({ type: 'order', first: (want ?? d.options[0]!).id });
  }
}

/** Run optional/choose/order decisions of `player` taking the first legal answer (yes), until it passes. */
export function labels(
  g: TestGame,
  zone: Parameters<TestGame['zone']>[1],
  player: 'p1' | 'p2',
): string[] {
  return g.zone(player, zone).map((c) => c.card);
}

/** Answer a "top or bottom" (or any named-option) pick. */
export function pickOption(g: TestGame, id: string): void {
  const d = queries.decision(g.state);
  // With a single Life card, top and bottom are the same card: the engine may not ask.
  if (d?.kind !== 'choose' || !d.options?.some((o) => o.id === id)) return;
  g.act({ type: 'pick', choice: { option: id } });
}
