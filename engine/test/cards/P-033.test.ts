/** P-033 Monkey.D.Luffy. QA-PROMO Q19. */
import { describe, expect, it } from 'vitest';
import { activate, cardsOf, dec, hand, mk, offeredAb, rested, V } from './helpers-st0109g7.ts';

const ID = 'P-033';
const AB = 'activate';

describe('P-033 Monkey.D.Luffy', () => {
  it("[Activate: Main]: you may place this Character at the bottom of the owner's deck: draw 1 card", () => {
    const g = mk({ characters: [ID], deck: [V.c1, V.c2, V.c3] });
    activate(g, g.find('p1', 'characters', ID), AB);
    expect(g.zone('p1', 'characters')).toHaveLength(0);
    expect(hand(g, 'p1')).toEqual([V.c1]);
    expect(cardsOf(g, 'p1', 'deck')).toEqual([V.c2, V.c3, ID]);
  });

  it('Q19: with 1 card in the deck the deck never reaches 0: you draw it and do not lose', () => {
    const g = mk({ characters: [ID], deck: [V.c1] });
    activate(g, g.find('p1', 'characters', ID), AB);
    expect(hand(g, 'p1')).toEqual([V.c1]);
    expect(cardsOf(g, 'p1', 'deck')).toEqual([ID]);
    expect(dec(g)?.kind).toBe('main');
  });

  it('a rested Luffy can still pay the cost (it is not a rest cost)', () => {
    const g = mk({ characters: [rested(ID)], deck: [V.c1, V.c2] });
    expect(offeredAb(g, g.find('p1', 'characters', ID), AB)).toBe(true);
  });

  it('is offered on your own turn only', () => {
    const g = mk({ characters: [ID], deck: [V.c1] }, {}, { turn: 4, activePlayer: 'p2' });
    expect(offeredAb(g, g.find('p1', 'characters', ID), AB)).toBe(false);
  });

  it('the Character is gone for the rest of the turn: it cannot be activated twice', () => {
    const g = mk({ characters: [ID, ID], deck: [V.c1, V.c2, V.c3] });
    activate(g, g.find('p1', 'characters', ID), AB);
    expect(g.zone('p1', 'characters')).toHaveLength(1);
    expect(hand(g, 'p1')).toHaveLength(1);
  });
});
