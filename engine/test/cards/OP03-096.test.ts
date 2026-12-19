/** OP03-096 Tempest Kick Sky Slicer (Event, cost 2). */
import { describe, expect, it } from 'vitest';
import { expectDecision, hand, none, pick, play } from './helpers.ts';
import { canPick, cardsIn, damageGame, lowerCost, mk, V } from './helpers-op03g4.ts';

const ID = 'OP03-096';
const STAGE3 = 'OP03-075'; // Stage, cost 3
const STAGE5 = 'OP18-075'; // Stage, cost 5
const start = (p2: Parameters<typeof mk>[1] = {}) => {
  const g = mk({ hand: [ID] }, { characters: [V.c1, V.c2], ...p2 });
  lowerCost(g, V.c1, 1); // [V.c1] is now a Character with a cost of 0
  return g;
};

describe('OP03-096 Tempest Kick Sky Slicer: [Main]', () => {
  it('K.O.s a Character with a cost of 0; a Character with a cost of 1 is not a candidate', () => {
    const g = start();
    play(g, ID);
    expect(canPick(g, g.find('p2', 'characters', V.c1))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c2))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c1)]);
    expect(cardsIn(g, 'p2', 'characters')).toEqual([V.c2]);
    expect(cardsIn(g, 'p2', 'trash')).toEqual([V.c1]);
  });

  it('K.O.s a Stage with a cost of 3 or less', () => {
    const g = start({ stage: STAGE3 });
    play(g, ID);
    expect(canPick(g, g.find('p2', 'stage', STAGE3))).toBe(true); // cost 3: the boundary
    pick(g, [g.find('p2', 'stage', STAGE3)]);
    expect(cardsIn(g, 'p2', 'stage')).toEqual([]);
    expect(cardsIn(g, 'p2', 'trash')).toEqual([STAGE3]);
    expect(cardsIn(g, 'p2', 'characters')).toHaveLength(2);
  });

  it('a Stage with a cost of 4 or more is not a candidate', () => {
    const g = start({ stage: STAGE5 });
    play(g, ID);
    expect(canPick(g, g.find('p2', 'stage', STAGE5))).toBe(false);
    expect(canPick(g, g.find('p2', 'characters', V.c1))).toBe(true);
  });

  it('reading (audit R22): one card in total, a Character or a Stage, not one of each', () => {
    const g = start({ stage: STAGE3 });
    play(g, ID);
    pick(g, [g.find('p2', 'characters', V.c1)]);
    expectDecision(g, 'main', 'p1');
    expect(cardsIn(g, 'p2', 'stage')).toEqual([STAGE3]);
    expect(cardsIn(g, 'p2', 'characters')).toEqual([V.c2]);
  });

  it('"up to 1": may K.O. nothing', () => {
    const g = start({ stage: STAGE3 });
    play(g, ID);
    none(g);
    expect(cardsIn(g, 'p2', 'characters')).toHaveLength(2);
    expect(cardsIn(g, 'p2', 'stage')).toEqual([STAGE3]);
  });
});

describe('OP03-096 Tempest Kick Sky Slicer: [Trigger]', () => {
  it('draws 2 cards', () => {
    const g = damageGame(ID, { leader: 'ST03-001' }, {});
    g.act({ type: 'trigger', activate: true });
    expect(hand(g, 'p1')).toHaveLength(2);
  });
});
