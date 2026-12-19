/** Shared fixtures for the OP-04 group 3 card tests (OP04-044 to OP04-070). */
import type { PlayerSpec } from '@optcg/engine';
import type { TestGame } from '../fixtures/index.ts';
import { dec, game, PLAIN_PURPLE, V } from './helpers.ts';

export { cardsOf, finishOrder } from './helpers-luffyace.ts';
export { oppAttack } from './helpers-op15g2.ts';
export { damageWith } from './triggers.ts';
export { canPick, offeredAb, koBy } from './helpers-w3s.ts';
export { counterStep } from './helpers-luffyace.ts';

/** [Ice Oni] (OP04-047, Blue {Animal Kingdom Pirates}, cost 8, 0 power; unscripted here, so inert). */
export const ICE = 'OP04-047';
/** [Plague Rounds] (OP04-055). */
export const PLAGUE = 'OP04-055';
/** OP03-058 Iceburg: Purple {Water Seven} Leader (its text is an [Activate: Main] only). */
export const WS_LEADER = 'OP03-058';
/** ST03-001 Crocodile: Blue {Baroque Works} Leader (Activate: Main only). */
export const BW_LEADER = 'ST03-001';
/** ST04-001 Kaido: Purple {Animal Kingdom Pirates} Leader; neither {Water Seven} nor {Baroque Works}. */
export const AKP_LEADER = PLAIN_PURPLE;
/** A {Baroque Works} vanilla (OP14-095 Mr.9, cost 5, 6000) and an {Animal Kingdom Pirates} vanilla (V.c4). */
export const BW_CARD = 'OP14-095';
export const AKP_CARD = V.c4;
/** An Event with a base cost of 2 (inert; tests plant a [Main] when needed). */
export const EVENT_2 = 'ST02-017';

export const ids = (g: TestGame, p: 'p1' | 'p2', zone: Parameters<TestGame['zone']>[1]): string[] =>
  g.zone(p, zone).map((c) => c.card);

/** p1's turn, `active` DON!! (default 10). */
export const mk = (
  p1: Partial<PlayerSpec> & { leader: string },
  p2: Partial<PlayerSpec> & { leader: string } = { leader: PLAIN_PURPLE },
  active = 10,
): TestGame => game({ costArea: { active, rested: 0 }, ...p1 }, p2);

/** Finish a pending "rest to the bottom" ordering, if there is one. */
export const settle = (g: TestGame): void => {
  while (dec(g)?.kind === 'order') g.act(g.legal().find((a) => a.type === 'order')!);
};
