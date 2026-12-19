/**
 * ST12-011 Sanji (Blue Character, cost 2, 3000, no Counter, {Straw Hat Crew}).
 * "[DON!! x1][When Attacking] If you have 5 or less cards in your hand, this Character gains +2000
 *  power until the start of your next turn."
 * Official Q&A: the +2000 stays even if the hand grows to 6 or more later; activating twice in one
 * turn stacks to +4000.
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  activate,
  at,
  attack,
  endBattle,
  endTurn,
  hand,
  kind,
  LDR,
  mk,
  pick,
  S,
  times,
  yes,
  idle,
} from './helpers-st10-14-ind-g2.ts';

const SA = 'ST12-011';
function swing(handN: number, don = 1) {
  const g = mk({ leader: LDR.blue, characters: [{ card: SA, don }], hand: times(handN, S.c1) }, {});
  const sanji = at(g, 'p1', 'characters', SA);
  attack(g, sanji, g.leader('p2'));
  return { g, sanji };
}

describe('ST12-011 Sanji', () => {
  it('with 5 cards in hand (boundary) it gains +2000: 3000 + 1000 (DON!!) + 2000', () => {
    const { g, sanji } = swing(5);
    expect(g.power(sanji)).toBe(6000);
  });

  it('with 6 cards in hand it gains nothing: 3000 + 1000', () => {
    const { g, sanji } = swing(6);
    expect(g.power(sanji)).toBe(4000);
  });

  it('with 0 cards in hand it gains +2000', () => {
    const { g, sanji } = swing(0);
    expect(g.power(sanji)).toBe(6000);
  });

  it('[DON!! x1]: with no DON!! given there is no trigger at all', () => {
    const { g, sanji } = swing(3, 0);
    expect(g.power(sanji)).toBe(3000);
  });

  it('Q&A: the +2000 stays after the hand grows to 6 during the turn (Pudding returns to hand)', () => {
    const g = mk(
      { leader: LDR.blue, characters: [{ card: SA, don: 1 }, 'ST12-012'], hand: times(5, S.c1) },
      {},
    );
    const sanji = at(g, 'p1', 'characters', SA);
    attack(g, sanji, g.leader('p2'));
    expect(g.power(sanji)).toBe(6000);
    endBattle(g);
    activate(g, at(g, 'p1', 'characters', 'ST12-012')); // [Activate:Main] return Pudding to hand
    expect(hand(g)).toHaveLength(6);
    expect(g.power(sanji)).toBe(6000);
  });

  it('lasts until the start of my next turn: still +2000 on the opponent turn (3000 + 2000), gone on my next turn', () => {
    const { g, sanji } = swing(2);
    endBattle(g);
    expect(kind(g)).toBe('main');
    endTurn(g);
    expect(kind(g)).toBe('main'); // the opponent's Main Phase
    expect(g.power(sanji)).toBe(5000); // DON!! gives no power on the opponent's turn
    act(g, { type: 'endTurn' });
    expect(idle(g, 'p1')).toBe(true); // my next turn: the Character stays on the field, +2000 has ended
    expect(g.power(sanji)).toBe(3000); // the DON!! went back to the cost area; the +2000 is over
  });

  it('Q&A: when it attacks twice in a turn the bonuses stack to +4000', () => {
    const g = mk(
      {
        leader: { card: LDR.zs, don: 1 },
        characters: [{ card: SA, don: 1 }, S.c2],
        hand: times(2, S.c1),
      },
      {},
    );
    const sanji = at(g, 'p1', 'characters', SA);
    attack(g, sanji, g.leader('p2'));
    endBattle(g);
    // ST12-001 Leader: return a Character with cost 2+ (Sai) to set Sanji active again.
    attack(g, g.leader('p1'), g.leader('p2'));
    yes(g);
    pick(g, at(g, 'p1', 'characters', S.c2));
    pick(g, sanji);
    endBattle(g);
    expect(g.card(sanji).rested).toBe(false);
    attack(g, sanji, g.leader('p2'));
    expect(g.power(sanji)).toBe(3000 + 1000 + 2000 + 2000);
  });
});
