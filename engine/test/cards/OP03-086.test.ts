/** OP03-086 Spandam. */
import { describe, expect, it } from 'vitest';
import { expectDecision, hand, none, pick, play, trash } from './helpers.ts';
import { canPick, CP, cardsIn, CP_LEADER, mk, OTHER_LEADER, V } from './helpers-op03g4.ts';

const ID = 'OP03-086';
const start = (deck: string[], leader = CP_LEADER) => mk({ leader, hand: [ID], deck });

describe('OP03-086 Spandam', () => {
  it('[On Play] with a "CP" Leader: looks at 3, adds up to 1 "CP" card other than [Spandam] to hand, trashes the rest', () => {
    const g = start([V.c1, CP.c3, ID, CP.c2, V.c2]);
    play(g, ID);
    expect(canPick(g, g.find('p1', 'deck', CP.c3))).toBe(true);
    expect(canPick(g, g.find('p1', 'deck', ID))).toBe(false); // another [Spandam]
    expect(canPick(g, g.find('p1', 'deck', V.c1))).toBe(false);
    pick(g, [g.find('p1', 'deck', CP.c3)]);
    expect(hand(g, 'p1')).toEqual([CP.c3]);
    expect(trash(g, 'p1').sort()).toEqual([ID, V.c1].sort());
    expect(cardsIn(g, 'p1', 'deck')).toEqual([CP.c2, V.c2]); // only the top 3 were looked at
  });

  it('a type including "CP" is enough: a {CP6} card qualifies', () => {
    const g = start([V.c1, CP.c2, V.c2]);
    play(g, ID);
    pick(g, [g.find('p1', 'deck', CP.c2)]);
    expect(hand(g, 'p1')).toEqual([CP.c2]);
  });

  it('"up to 1": may take nothing; all 3 cards are trashed', () => {
    const g = start([CP.c3, CP.c2, V.c1, V.c2]);
    play(g, ID);
    none(g);
    expect(hand(g, 'p1')).toEqual([]);
    expect(trash(g, 'p1')).toHaveLength(3);
    expect(cardsIn(g, 'p1', 'deck')).toEqual([V.c2]);
  });

  it('no eligible card among the 3: the look is shown (max 0) and all are trashed', () => {
    const g = start([V.c1, V.c2, V.c3, CP.c3]);
    play(g, ID);
    const d = expectDecision(g, 'choose', 'p1');
    expect(d.max).toBe(0);
    g.act({ type: 'done' });
    expect(trash(g, 'p1')).toHaveLength(3);
  });

  it('the Leader check is an effect condition: with a Leader that is not "CP" nothing is looked at or trashed', () => {
    const g = start([CP.c3, V.c1, V.c2], OTHER_LEADER);
    play(g, ID);
    expectDecision(g, 'main', 'p1');
    expect(hand(g, 'p1')).toEqual([]);
    expect(trash(g, 'p1')).toEqual([]);
    expect(cardsIn(g, 'p1', 'deck')).toHaveLength(3);
  });
});
