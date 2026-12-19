/** ST12-011 Sanji. */
import { describe, expect, it } from 'vitest';
import { BLUE, accept, pick, V } from './helpers.ts';
import { applyOp } from '../../src/testing.ts';
import { attack, finishBattle, mk } from './helpers-st1214g2.ts';

const ID = 'ST12-011';
const start = (handSize: number, don = 1) =>
  mk({ characters: [{ card: ID, don }], hand: Array(handSize).fill(BLUE) });

describe('ST12-011 Sanji', () => {
  it('[DON!! x1][When Attacking]: with 5 or less cards in hand, gains +2000 power', () => {
    const g = start(5);
    const s = g.find('p1', 'characters', ID);
    attack(g, s);
    expect(g.power(s)).toBe(6000); // 3000 + 1000 (DON!!) + 2000
  });

  it('with 6 cards in hand there is no bonus', () => {
    const g = start(6);
    const s = g.find('p1', 'characters', ID);
    attack(g, s);
    expect(g.power(s)).toBe(4000);
  });

  it('does not fire without a DON!! card given', () => {
    const g = start(0, 0);
    const s = g.find('p1', 'characters', ID);
    attack(g, s);
    expect(g.power(s)).toBe(3000);
  });

  it('QA-ST12 Q3: the +2000 is kept when the hand grows to 6 or more afterwards', () => {
    const g = start(5);
    const s = g.find('p1', 'characters', ID);
    attack(g, s);
    g.state = applyOp(g.state, { op: 'draw', player: 'p1', n: 2 }).state;
    expect(g.zone('p1', 'hand')).toHaveLength(7);
    expect(g.power(s)).toBe(6000);
  });

  it('QA-ST12 Q4: activated twice in one turn (set active by ST12-001), it gains +4000 in all', () => {
    const g = mk({
      leader: { card: 'ST12-001', don: 1 },
      characters: [{ card: ID, don: 1 }, V.c3],
      hand: Array(4).fill(BLUE), // 5 after the Leader returns a Character
    });
    const s = g.find('p1', 'characters', ID);
    attack(g, s);
    finishBattle(g);
    attack(g, g.leader('p1'));
    accept(g);
    pick(g, [g.find('p1', 'characters', V.c3)]);
    pick(g, [s]);
    finishBattle(g);
    expect(g.card(s).rested).toBe(false);
    attack(g, s);
    expect(g.power(s)).toBe(8000); // 3000 + 1000 (DON!!) + 2000 + 2000
  });
});
