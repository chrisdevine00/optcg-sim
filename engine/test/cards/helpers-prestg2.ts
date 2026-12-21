/**
 * Helpers for the P-rest group 2 card tests (P-090 to P-148). Every named card below is a vanilla
 * (or has no script) unless noted, so no [On Play] runs where the tests place it.
 */
import type { PlayerSpec } from '@optcg/engine';
import { applyOp } from '../../src/testing.ts';
import type { TestGame } from '../fixtures/index.ts';
import { game, PLAIN_BLUE } from './helpers.ts';

export { canPick, activate, offeredAb, koBy } from './helpers-w3s.ts';
export { PLAIN_BLUE };

/** {Straw Hat Crew} Leader (Red, 5000 power), its [Activate: Main] is inert here. */
export const SHC_LEADER = 'ST01-001';
/** [Nami] Leader (OP11-041), nothing it does is triggered by the tests. */
export const NAMI_LEADER = 'OP11-041';
/** {Navy} Leader (Red, ST06-001). */
export const NAVY_LEADER = 'ST06-001';
/** Vanillas: {Big Mom Pirates} cost 2 and 4 (Yellow), cost 5 (Purple) and cost 7 (Yellow). */
export const BM = { c2: 'OP03-103', c4: 'OP03-106', c5: 'OP13-070', c7: 'EB01-055' } as const;
/** {Neptunian} cost 6 (Green); {Fish-Man Island} cost 5 and 6. */
export const NEPT6 = 'OP11-033';
export const FMI5 = 'OP11-032';
export const FMI6 = 'OP11-111';
/** {Egghead} Yellow cost 5 and Red cost 3. */
export const EGG5 = 'OP13-101';
export const EGG3 = 'ST21-006';
/** {Baroque Works} Black cost 5 and 4. */
export const BW5 = 'OP14-095';
export const BW4 = 'ST38-014';
/** Yellow cost 3, 5000 power with a [Trigger]; Purple vanilla cost 8 / 10 and cost 10 / 12000. */
export const TRIG3 = 'OP03-100';
export const C8 = 'OP18-062';
export const C10 = 'P-041';

/** A position where p1 has 10 active DON!! and a {Straw Hat Crew} Leader unless given. */
export function mk(
  p1: Partial<PlayerSpec> = {},
  p2: Partial<PlayerSpec> = {},
  extra: Parameters<typeof game>[2] = {},
): TestGame {
  return game(
    { leader: SHC_LEADER, costArea: { active: 10, rested: 0 }, ...p1 },
    { leader: PLAIN_BLUE, ...p2 },
    extra,
  );
}

/** Change a Character's cost by `amount` for the turn (a stand-in for the effect that did it). */
export function costMod(
  g: TestGame,
  who: 'p1' | 'p2',
  card: string,
  amount: number,
  nth = 0,
  turn = 3,
): void {
  g.state = applyOp(g.state, {
    op: 'modifier',
    mod: {
      kind: 'cost',
      target: g.find(who, 'characters', card, nth),
      amount,
      duration: { kind: 'thisTurn', turn },
      controller: who === 'p1' ? 'p2' : 'p1',
    },
  }).state;
}

export const endTurn = (g: TestGame): void => {
  g.act({ type: 'endTurn' });
};
