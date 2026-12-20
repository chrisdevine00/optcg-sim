/** P-031 Uta. */
import { describe, expect, it } from 'vitest';
import { addMost } from './helpers.ts';
import { don, mk, option, play } from './helpers-st0109g7.ts';

const ID = 'P-031';
const start = () => mk({ hand: [ID], costArea: { active: 6, rested: 0 } });

describe('P-031 Uta', () => {
  it('[On Play]: adds up to 1 DON!! card from your DON!! deck and rests it', () => {
    const g = start();
    play(g, ID);
    addMost(g);
    expect(don(g, 'p1')).toMatchObject({ active: 1, rested: 6, deck: 3 });
  });

  it('"up to 1": may add none', () => {
    const g = start();
    play(g, ID);
    option(g, '0');
    expect(don(g, 'p1')).toMatchObject({ active: 1, rested: 5, deck: 4 });
  });

  it('with an empty DON!! deck nothing is added and nothing is asked', () => {
    const g = mk({ hand: [ID] });
    play(g, ID);
    expect(don(g, 'p1')).toMatchObject({ deck: 0, rested: 5 });
    expect(g.decider).toBe('p1');
  });

  it('does not fire when the card is already on the field', () => {
    const g = mk({ characters: [ID], costArea: { active: 6, rested: 0 } });
    expect(don(g, 'p1')).toMatchObject({ rested: 0, deck: 4 });
  });
});
