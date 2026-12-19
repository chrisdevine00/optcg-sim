/** OP04-113 Rabiyan: [Trigger] play this card (no other text). */
import { describe, expect, it } from 'vitest';
import { hand } from './helpers.ts';
import { cardsOf, trigGame } from './helpers-a10g4.ts';

const ID = 'OP04-113';

describe('OP04-113 Rabiyan', () => {
  it('[Trigger]: plays this card', () => {
    const g = trigGame(ID);
    g.act({ type: 'trigger', activate: true });
    expect(cardsOf(g, 'p1', 'characters')).toEqual([ID]);
  });

  it('declining adds it to the hand', () => {
    const g = trigGame(ID);
    g.act({ type: 'trigger', activate: false });
    expect(hand(g, 'p1')).toEqual([ID]);
    expect(cardsOf(g, 'p1', 'characters')).toEqual([]);
  });
});
