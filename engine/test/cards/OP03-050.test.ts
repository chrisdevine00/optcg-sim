/** OP03-050 Boodle. */
import { describe, expect, it } from 'vitest';
import { accept, decline, expectDecision, trash, V } from './helpers.ts';
import { koBy, mk } from './helpers-op03g3.ts';

const ID = 'OP03-050';
const deck = () => [V.c1, V.c2, V.c3];

describe('OP03-050 Boodle', () => {
  it('has [Blocker]', () => {
    const g = mk({ characters: [ID] });
    expect(g.card(g.find('p1', 'characters', ID)).keywords).toContain('Blocker');
  });

  it('[On K.O.] you may trash 1 card from the top of your deck', () => {
    const g = mk({ characters: [ID], deck: deck() });
    koBy(g, 'p1', ID, 'p2');
    expectDecision(g, 'optional', 'p1');
    accept(g);
    expect(trash(g, 'p1')).toEqual(expect.arrayContaining([V.c1, ID]));
    expect(trash(g, 'p1')).toHaveLength(2);
    expect(g.zone('p1', 'deck').map((c) => c.card)).toEqual([V.c2, V.c3]);
  });

  it('may decline: the deck is untouched', () => {
    const g = mk({ characters: [ID], deck: deck() });
    koBy(g, 'p1', ID, 'p2');
    decline(g);
    expect(g.zone('p1', 'deck')).toHaveLength(3);
    expect(trash(g, 'p1')).toEqual([ID]);
  });

  it('fires when K.O.’d by your own effect too', () => {
    const g = mk({ characters: [ID], deck: deck() });
    koBy(g, 'p1', ID, 'p1');
    accept(g);
    expect(g.zone('p1', 'deck')).toHaveLength(2);
  });
});
