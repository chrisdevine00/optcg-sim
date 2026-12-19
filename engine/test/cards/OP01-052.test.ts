/** OP01-052 Raizo. */
import { describe, expect, it } from 'vitest';
import { hand } from './helpers.ts';
import { attackLeader, finishBattle, mk, restedCard, V } from './helpers-op01g3.ts';

const ID = 'OP01-052';
const start = (others: (string | ReturnType<typeof restedCard>)[]) =>
  mk({ characters: [ID, ...others], deck: [V.c1, V.c2, V.c3, V.c4] });

describe('OP01-052 Raizo', () => {
  it('[When Attacking][Once Per Turn] with 2 or more rested Characters: draws 1 card', () => {
    const g = start([restedCard(V.c1)]);
    attackLeader(g, g.find('p1', 'characters', ID));
    expect(hand(g, 'p1')).toEqual([V.c1]);
  });

  it('QA-OP01 Q37: the attacking Raizo (rested by the attack) counts: 1 other rested Character is enough', () => {
    const g = start([restedCard(V.c2), V.c1]);
    attackLeader(g, g.find('p1', 'characters', ID));
    expect(hand(g, 'p1')).toHaveLength(1);
  });

  it('with fewer than 2 rested Characters (the attacker alone) nothing is drawn', () => {
    const g = start([V.c1]);
    attackLeader(g, g.find('p1', 'characters', ID));
    finishBattle(g);
    expect(hand(g, 'p1')).toEqual([]);
  });

  it('the Leader is not a Character: a rested Leader does not count', () => {
    const g = start([]);
    attackLeader(g, g.find('p1', 'characters', ID));
    finishBattle(g);
    expect(hand(g, 'p1')).toEqual([]);
  });
});
