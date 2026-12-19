/** Shared constants for the ST-12 / ST-14 group 2 card tests. Every card named is a vanilla unless noted. */
import type { InstanceId, PlayerSpec } from '@optcg/engine';
import type { TestGame } from '../fixtures/index.ts';
import { game, PLAIN_BLUE, V } from './helpers.ts';
import { mk as mk15, RED_LEADER } from './helpers-op15g1.ts';

export { activate, offeredAb, canPick, pickable } from './helpers-w3s.ts';
export { koByEffect, settle, ids } from './helpers-op14g4.ts';
export { p2Attacks, finishBattle } from './helpers-w4sb.ts';
export { damageGame } from './helpers-hancock-rosi.ts';
export { boost } from './helpers-op15g1.ts';
export { V };

/** Black cost 8 / 10000 [Issho], Purple cost 10 / 12000 [Luffy P-041]. */
export const C8 = 'OP12-082';
export const C10 = 'P-041';
/** Black {Straw Hat Crew} vanillas: cost 3, 4, 5, 6. */
export const SHC = { c3: 'ST08-011', c4: 'ST14-005', c5: 'ST14-010', c6: 'ST14-013' } as const;
/** <Slash> vanillas: cost 2 (ST12-015), cost 5 (OP15-030), cost 6 (OP02-055). {Muggy Kingdom}: cost 3 Wisdom (ST12-004), cost 4 Special (ST12-005). */
export const SLASH = { c2: 'ST12-015', c5: 'OP15-030', c6: 'OP02-055' } as const;
export const MUGGY = { c3: 'ST12-004', c4: 'ST12-005' } as const;

/** p1 attacks p2's Leader with `attacker` (Main Phase, turn 3). */
export function attack(g: TestGame, attacker: InstanceId, target?: InstanceId): void {
  g.act({ type: 'attack', attacker, target: target ?? g.leader('p2') });
}

/** p1 position: 6 active DON!! (room to give some), the Red Leader unless given; p2 a plain Leader. */
export const mk = (
  p1: Partial<PlayerSpec> = {},
  p2: Partial<PlayerSpec> = {},
  extra: Parameters<typeof game>[2] = {},
): TestGame => mk15({ costArea: { active: 6, rested: 0 }, ...p1 }, p2, extra);
export { PLAIN_BLUE };
export const LEADER = RED_LEADER;

import { dec } from './helpers.ts';
export { setCostMod } from './helpers-sabo.ts';
export { counterGame } from './helpers-op14g4.ts';

/** Pick the i-th named option of the open decision (a mode, top or bottom). */
export function mode(g: TestGame, i: number): void {
  const d = dec(g);
  if (d?.kind !== 'choose' || !d.options) throw new Error(`no options: ${JSON.stringify(d)}`);
  g.act({ type: 'pick', choice: { option: d.options[i]!.id } });
}

/** Answer every open look/order/choose decision with its first legal action until the Main Phase. */
export function drain(g: TestGame): number {
  let n = 0;
  while (dec(g) && dec(g)!.kind !== 'main' && n < 20) {
    const a = g.legal().find((x) => x.type === 'pick' || x.type === 'order' || x.type === 'done');
    if (!a) break;
    g.act(a);
    n++;
  }
  return n;
}

/** The card ids of a zone. */
export const zoneIds = (
  g: TestGame,
  p: 'p1' | 'p2',
  z: Parameters<TestGame['zone']>[1],
): string[] => g.zone(p, z).map((c) => c.card);
