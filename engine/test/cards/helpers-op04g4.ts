/** Shared fixtures for the OP-04 group 4 card tests (OP04-071 to OP04-095). */
import type { PlayerSpec } from '@optcg/engine';
import type { TestGame } from '../fixtures/index.ts';
import { game, PLAIN_PURPLE, times, V } from './helpers.ts';

export { oppAttack } from './helpers-op15g2.ts';
export { counterStep, useCounter, finishOrder, cardsOf } from './helpers-luffyace.ts';
export { canPick, activate, offeredAb } from './helpers-w3s.ts';
export { canAccept, canActivate, canAttack, offers } from './helpers-op16g1.ts';
export {
  DRESS_LEADER,
  DRESS2,
  DRESS3,
  DRESS5,
  OTHER_LEADER,
  DRESS_STAGE,
} from './helpers-a10g3.ts';
export { BW_CARD, BW_LEADER } from './helpers-op04g3.ts';

/** OP14-095 Mr.9 is a {Baroque Works} vanilla; a vanilla with no Dressrosa type is V.c4. */
export const NON_DRESS = V.c4;
/** Ten identical cards for a trash. */
export const trashOf = (n: number, card: string = V.c1): string[] => times(n, card);
export const ca = (n: number) => ({ active: n, rested: 0 });


export { withAbilities, type Ability } from '../../src/testing.ts';
import type { Ability } from '../../src/testing.ts';

/** A permanent that makes the card it sits on unable to be K.O.'d by effects. */
export const PROTECTED: Ability[] = [
  {
    id: 'prot',
    kind: 'permanent',
    apply: [
      {
        restrict: {
          target: { from: 'self', owner: 'you' },
          what: { cannotBeKOd: { cause: 'effect' } },
        },
      },
    ],
  },
];

/** p1's turn, `active` DON!! (default 10); p2's leader defaults to a plain Purple one. */
export const mk = (
  p1: Partial<PlayerSpec> & { leader: PlayerSpec['leader'] },
  p2: Partial<PlayerSpec> = {},
  active = 10,
): TestGame => game({ costArea: { active, rested: 0 }, ...p1 }, { leader: PLAIN_PURPLE, ...p2 });
