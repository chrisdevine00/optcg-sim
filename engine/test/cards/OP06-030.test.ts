/** OP06-030 Dosun. */
import { describe, expect, it } from 'vitest';
import { dec, hand, V } from './helpers.ts';
import { attackLeader, finishBattle, koByEffect, mk } from './helpers-a09g1.ts';
import { game, PLAIN_BLUE } from './helpers.ts';

const ID = 'OP06-030';
const NFP = 'OP06-020';

describe('OP06-030 Dosun', () => {
  it('[When Attacking] with a {New Fish-Man Pirates} Leader: +2000 power until the start of your next turn, then add 1 Life to hand', () => {
    const g = mk({ leader: NFP, characters: [ID], life: [V.c1, V.c2, V.c3] });
    const id = g.find('p1', 'characters', ID);
    attackLeader(g, id);
    expect(g.power(id)).toBe(6000);
    expect(g.life('p1')).toBe(2);
    expect(hand(g, 'p1')).toEqual([V.c1]);
    finishBattle(g);
    g.act({ type: 'endTurn' });
    expect(g.power(id)).toBe(6000);
    g.act({ type: 'endTurn' });
    expect(g.power(id)).toBe(4000);
  });

  it("cannot be K.O.'d in battle during the opponent's next turn, rested Dosun attacked", () => {
    const g = game(
      { leader: NFP, characters: [ID], life: [V.c1, V.c2, V.c3] },
      { leader: PLAIN_BLUE, characters: [V.c7] },
    );
    attackLeader(g, g.find('p1', 'characters', ID));
    finishBattle(g);
    g.act({ type: 'endTurn' });
    // p2's turn: Dosun is rested; their 9000 Character attacks it.
    g.act({
      type: 'attack',
      attacker: g.find('p2', 'characters', V.c7),
      target: g.find('p1', 'characters', ID),
    });
    finishBattle(g);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([ID]);
  });

  it('an effect can still K.O. it (only battle is covered)', () => {
    const g = mk({ leader: NFP, characters: [ID], life: [V.c1, V.c2, V.c3] });
    attackLeader(g, g.find('p1', 'characters', ID));
    koByEffect(g, 'p1', ID);
    expect(g.zone('p1', 'characters')).toHaveLength(0);
  });

  it('with another Leader nothing happens, no Life card either', () => {
    const g = mk({ characters: [ID], life: [V.c1, V.c2] });
    attackLeader(g, g.find('p1', 'characters', ID));
    expect(dec(g)?.kind).toBe('block');
    expect(g.power(g.find('p1', 'characters', ID))).toBe(4000);
    expect(g.life('p1')).toBe(2);
  });

  it('does not need a DON!! given (no [DON!!] condition)', () => {
    const g = mk({ leader: NFP, characters: [ID], life: [V.c1, V.c2] });
    attackLeader(g, g.find('p1', 'characters', ID));
    expect(g.life('p1')).toBe(1);
  });
});
