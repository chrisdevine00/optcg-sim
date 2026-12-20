/** ST05-006 Gild Tesoro. */
import { describe, expect, it } from 'vitest';
import {
  accept,
  attack,
  decline,
  don,
  finishBattle,
  hand,
  mk,
  payDon,
} from './helpers-st0109g3.ts';

const ID = 'ST05-006';
const start = (active = 10) => mk({ characters: [ID], costArea: { active, rested: 0 } });

describe('ST05-006 Gild Tesoro', () => {
  it('[When Attacking] DON!! -2: draws 2 cards', () => {
    const g = start();
    attack(g, g.find('p1', 'characters', ID));
    accept(g);
    payDon(g);
    expect(hand(g, 'p1')).toHaveLength(2);
    expect(don(g, 'p1').deck).toBe(2);
    finishBattle(g);
  });

  it('declining the DON!! -2 draws nothing', () => {
    const g = start();
    attack(g, g.find('p1', 'characters', ID));
    decline(g);
    expect(hand(g, 'p1')).toHaveLength(0);
    expect(don(g, 'p1').deck).toBe(0);
    finishBattle(g);
  });

  it('with only 1 DON!! on the field the cost cannot be paid', () => {
    const g = start(1);
    attack(g, g.find('p1', 'characters', ID));
    finishBattle(g);
    expect(hand(g, 'p1')).toHaveLength(0);
  });
});
