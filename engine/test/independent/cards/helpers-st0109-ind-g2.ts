/**
 * Helpers for the independent tests of ST-01 to ST-09, group 2 (ST02-014..017, ST03-xxx, ST04-001..003).
 * Public API, frozen fixtures and the shared helpers only. Scenery stats are noted next to each constant.
 */
import { queries, type InstanceId, type PlayerId } from '@optcg/engine';
import type { TestGame } from '../../fixtures/index.ts';
import { act, attack, decision, passBlock, takeDamage } from '../helpers.ts';

export * from './helpers-st37-38.ts';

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

/** DON!! on the field: cost area (active + rested) plus DON!! given to cards. */
export const donField = (g: TestGame, p: PlayerId): number => {
  const d = queries.don(g.state, p);
  return d.active + d.rested + d.given;
};
export const donDeckSize = (g: TestGame, p: PlayerId): number => queries.don(g.state, p).deck;

/** Scenery Characters with a known type and cost. All are vanilla (no text). */
export const SC = {
  /** ST03-002 Edward Weevil: Blue, cost 3, 5000, {The Seven Warlords of the Sea}. */
  warlord3: 'ST03-002',
  /** OP02-055 Dracule Mihawk: Blue, cost 6, 8000, {The Seven Warlords of the Sea}. */
  warlord6: 'OP02-055',
  /** ST06-009 Fullbody: Black, cost 2, 4000, {Navy}. */
  navy2: 'ST06-009',
  /** OP02-043 Roronoa Zoro: Green, cost 4, 6000, {FILM}/{Straw Hat Crew}/{Supernovas}. */
  nova4: 'OP02-043',
  /** ST03-012 Pacifista: Blue, cost 4, 6000, {Biological Weapon}/{Navy}. */
  pacifista: 'ST03-012',
} as const;

export type { InstanceId };

/** p2 (active) attacks `target` with its Character `attacker`; p1 declines to block and is at the Counter Step. */
export function toCounterStep(g: TestGame, attacker: string, target: InstanceId): void {
  attack(g, g.find('p2', 'characters', attacker), target);
  passBlock(g);
}

export { takeDamage };

/** Take the first offered pick of every pending `choose` (or finish it), until none is pending. */
export function settleChooses(g: TestGame, limit = 6): void {
  for (let i = 0; i < limit && decision(g)?.kind === 'choose'; i++) {
    const pick = g.legal().find((a) => a.type === 'pick');
    if (pick) g.act(pick);
    else act(g, { type: 'done' });
  }
}

/** End the Counter Step and let the damage resolve, declining every Life [Trigger]. */
export function finishCounter(g: TestGame): void {
  act(g, { type: 'endCounter' });
  takeDamage(g);
}
