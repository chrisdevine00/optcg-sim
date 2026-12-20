/** P-013 Gordon. */
import { describe, expect, it } from 'vitest';
import { expectDecision, none, pick, V } from './helpers.ts';
import { activate, canPick, cardsOf, mk, offeredAb } from './helpers-a09g1.ts';

const ID = 'P-013';
const AB = 'activate';

describe('P-013 Gordon', () => {
  it('[Activate: Main] place this Character at the bottom of the deck: -3000 power to up to 1 opponent Character this turn', () => {
    const g = mk({ characters: [ID], deck: [V.c1, V.c2] }, { characters: [V.c4, V.c1] });
    activate(g, g.find('p1', 'characters', ID), AB);
    expect(g.zone('p1', 'characters')).toHaveLength(0);
    expect(cardsOf(g, 'p1', 'deck').at(-1)).toBe(ID);
    expectDecision(g, 'choose', 'p1');
    pick(g, [g.find('p2', 'characters', V.c4)]);
    expect(g.power(g.find('p2', 'characters', V.c4))).toBe(3000);
    expect(g.power(g.find('p2', 'characters', V.c1))).toBe(3000);
    g.act({ type: 'endTurn' });
    g.act({ type: 'endTurn' });
    expect(g.power(g.find('p2', 'characters', V.c4))).toBe(6000);
  });

  it('only opponent Characters are targets', () => {
    const g = mk({ characters: [ID, V.c1] }, { characters: [V.c1] });
    activate(g, g.find('p1', 'characters', ID), AB);
    expect(canPick(g, g.leader('p2'))).toBe(false);
    expect(canPick(g, g.find('p1', 'characters', V.c1))).toBe(false);
    expect(canPick(g, g.find('p2', 'characters', V.c1))).toBe(true);
  });

  it('QA-PROMO Q13: the cost may be paid with no Character of the opponent chosen (or on the field)', () => {
    const g = mk({ characters: [ID] }, { characters: [V.c4] });
    activate(g, g.find('p1', 'characters', ID), AB);
    none(g);
    expect(g.power(g.find('p2', 'characters', V.c4))).toBe(6000);
    expect(g.zone('p1', 'characters')).toHaveLength(0);
  });

  it('may be used with no opponent Character (the cost still goes to the deck)', () => {
    const g = mk({ characters: [ID] });
    expect(offeredAb(g, g.find('p1', 'characters', ID), AB)).toBe(true);
  });

  it('a rested Raise Max can still pay the cost (it is not a rest cost)', () => {
    const g = mk({ characters: [{ card: ID, rested: true }] }, { characters: [V.c4] });
    expect(offeredAb(g, g.find('p1', 'characters', ID), AB)).toBe(true);
  });
});
