/** EB01-046 Brook (Straw Hat Crew). */
import { describe, expect, it } from 'vitest';
import { expectDecision, none, pick, play, V } from './helpers.ts';
import { canPick, cardsIn, costMod, finishBattle, mk, RED_LEADER } from './helpers-eb01g2.ts';

const ID = 'EB01-046';

describe('EB01-046 Brook', () => {
  it('[On Play] -1 cost on one Character, then K.O.s a cost-0 Character (the cost read after the -1)', () => {
    const g = mk({ leader: RED_LEADER, hand: [ID] }, { characters: [V.c1, V.c3] });
    play(g, ID);
    pick(g, [g.find('p2', 'characters', V.c1)]); // cost 1 -> 0
    expect(g.card(g.find('p2', 'characters', V.c1)).cost).toBe(0);
    expect(canPick(g, g.find('p2', 'characters', V.c1))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c3))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c1)]);
    expect(cardsIn(g, 'p2', 'characters')).toEqual([V.c3]);
  });

  it('the K.O. may take a different cost-0 Character than the one lowered', () => {
    const g = mk({ leader: RED_LEADER, hand: [ID] }, { characters: [V.c3, V.c2] });
    costMod(g, g.find('p2', 'characters', V.c2), -2);
    play(g, ID);
    pick(g, [g.find('p2', 'characters', V.c3)]); // 3 -> 2, not cost 0
    expect(canPick(g, g.find('p2', 'characters', V.c3))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c2)]);
    expect(cardsIn(g, 'p2', 'characters')).toEqual([V.c3]);
  });

  it('"up to 1" on both: nothing lowered, nothing K.O.\'d, even with a cost-0 Character', () => {
    const g = mk({ leader: RED_LEADER, hand: [ID] }, { characters: [V.c1] });
    costMod(g, g.find('p2', 'characters', V.c1), -1);
    play(g, ID);
    none(g);
    none(g);
    expect(cardsIn(g, 'p2', 'characters')).toEqual([V.c1]);
    expectDecision(g, 'main', 'p1');
  });

  it('[When Attacking] does the same', () => {
    const g = mk({ leader: RED_LEADER, characters: [ID] }, { characters: [V.c1] });
    g.act({ type: 'attack', attacker: g.find('p1', 'characters', ID), target: g.leader('p2') });
    pick(g, [g.find('p2', 'characters', V.c1)]);
    pick(g, [g.find('p2', 'characters', V.c1)]);
    expect(cardsIn(g, 'p2', 'characters')).toEqual([]);
    finishBattle(g);
  });

  it('only opposing Characters are targets, and the -1 lasts the turn', () => {
    const g = mk({ leader: RED_LEADER, hand: [ID], characters: [V.c1] }, { characters: [V.c3] });
    play(g, ID);
    expect(canPick(g, g.find('p1', 'characters', V.c1))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c3)]);
    expect(g.card(g.find('p2', 'characters', V.c3)).cost).toBe(2);
    expectDecision(g, 'main', 'p1'); // no cost-0 Character: the K.O. step has no target
  });
});
