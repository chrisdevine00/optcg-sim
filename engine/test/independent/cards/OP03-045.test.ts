/**
 * OP03-045 Carne (Blue Character, cost 3, 3000, Counter +1000, {East Blue}).
 * "[Blocker] [Opponent's Turn] If you have 20 or less cards in your deck, this Character gains +3000 power."
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  blockers,
  charIds,
  fillN,
  kind,
  LD,
  mine,
  oppAttackLeader,
  SC,
  theirs,
  trashIds,
  pass,
  lifeIds,
} from './helpers-op03-ind-g3.ts';

const ME = 'OP03-045';
const deckOf = (n: number) => fillN(SC.blueFill, n);
const defend = (deck: number, opp: string[] = []) =>
  theirs({ characters: [ME], deck: deckOf(deck) }, { characters: opp }, LD.blue, SC.blueFill);

describe('OP03-045 Carne', () => {
  it("[Opponent's Turn] with 20 cards in the deck (exactly the limit): 3000 + 3000 = 6000", () => {
    const g = defend(20);
    expect(g.power(g.find('p1', 'characters', ME))).toBe(6000);
  });

  it('with fewer cards in the deck (15): +3000 power', () => {
    const g = defend(15);
    expect(g.power(g.find('p1', 'characters', ME))).toBe(6000);
  });

  it('with 21 cards in the deck: no bonus, 3000 power', () => {
    const g = defend(21);
    expect(g.power(g.find('p1', 'characters', ME))).toBe(3000);
  });

  it('with an empty deck the condition still holds (0 is "20 or less")', () => {
    const g = defend(0);
    expect(g.power(g.find('p1', 'characters', ME))).toBe(6000);
  });

  it("it is an [Opponent's Turn] effect: on my own turn Carne stays at 3000", () => {
    const g = mine({ characters: [ME], deck: deckOf(15) }, {}, LD.blue, SC.blueFill);
    expect(g.power(g.find('p1', 'characters', ME))).toBe(3000);
  });

  it('[Blocker]: Carne can be declared as a blocker', () => {
    const g = defend(15);
    oppAttackLeader(g);
    expect(kind(g)).toBe('block');
    expect(blockers(g)).toEqual([g.find('p1', 'characters', ME)]);
  });

  it('blocking a 5000 attacker with the deck at 15: Carne (6000) survives', () => {
    const g = defend(15, [SC.c3]);
    act(g, {
      type: 'attack',
      attacker: g.find('p2', 'characters', SC.c3),
      target: g.leader('p1'),
    });
    act(g, { type: 'block', blocker: g.find('p1', 'characters', ME) });
    pass(g);
    expect(charIds(g)).toEqual([ME]);
    expect(trashIds(g)).toEqual([]);
    expect(lifeIds(g)).toHaveLength(4);
  });

  it('blocking a 5000 attacker with 21 cards in the deck: Carne (3000) is K.O.d', () => {
    const g = defend(21, [SC.c3]);
    act(g, {
      type: 'attack',
      attacker: g.find('p2', 'characters', SC.c3),
      target: g.leader('p1'),
    });
    act(g, { type: 'block', blocker: g.find('p1', 'characters', ME) });
    pass(g);
    expect(charIds(g)).toEqual([]);
    expect(trashIds(g)).toEqual([ME]);
    expect(lifeIds(g)).toHaveLength(4);
  });
});
