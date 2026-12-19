/** OP03-060 Kalifa. */
import { describe, expect, it } from 'vitest';
import {
  accept,
  decline,
  dec,
  don,
  expectDecision,
  hand,
  payDon,
  pick,
  trash,
  V,
} from './helpers.ts';
import { attack, ca, finishBattle, mk, RED_LEADER } from './helpers-op03g3.ts';

const ID = 'OP03-060';
const start = (active = 3) =>
  mk({ leader: RED_LEADER, characters: [ID], hand: [V.c1, V.c2], costArea: ca(active) });
const kalifa = (g: ReturnType<typeof start>) => g.find('p1', 'characters', ID);

describe('OP03-060 Kalifa', () => {
  it('[When Attacking] DON!! -1: draws 2 cards, then trashes 1 card from your hand', () => {
    const g = start();
    attack(g, kalifa(g));
    accept(g);
    payDon(g);
    expect(don(g, 'p1').deck).toBe(8);
    expectDecision(g, 'choose', 'p1');
    expect(hand(g, 'p1')).toHaveLength(4); // 2 drawn already
    pick(g, [g.find('p1', 'hand', V.c1)]);
    expect(hand(g, 'p1')).toHaveLength(3);
    expect(trash(g, 'p1')).toEqual([V.c1]);
    expect(g.zone('p1', 'deck')).toHaveLength(8);
    finishBattle(g);
  });

  it('the trashed card may be one just drawn', () => {
    const g = start();
    attack(g, kalifa(g));
    accept(g);
    payDon(g);
    pick(g, [g.find('p1', 'hand', 'OP02-060')]);
    expect(trash(g, 'p1')).toEqual(['OP02-060']);
  });

  it('declining the DON!! -1 draws nothing', () => {
    const g = start();
    attack(g, kalifa(g));
    decline(g);
    expect(hand(g, 'p1')).toHaveLength(2);
    expect(don(g, 'p1').deck).toBe(7);
    finishBattle(g);
  });

  it('with no DON!! on your field the cost cannot be paid and nothing is asked', () => {
    const g = start(0);
    attack(g, kalifa(g));
    expect(dec(g)?.kind).not.toBe('optional');
    expect(hand(g, 'p1')).toHaveLength(2);
  });
});
