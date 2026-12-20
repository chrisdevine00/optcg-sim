/** ST05-002 Ain. */
import { describe, expect, it } from 'vitest';
import { addMost } from './helpers-a10g3.ts';
import { don, mk, play } from './helpers-st0109g3.ts';

const ID = 'ST05-002';

describe('ST05-002 Ain', () => {
  it('[On Play] adds 1 DON!! from the DON!! deck, rested', () => {
    const g = mk({ hand: [ID], costArea: { active: 6, rested: 0 } });
    play(g, ID);
    addMost(g);
    expect(don(g, 'p1')).toMatchObject({ active: 2, rested: 5, deck: 3 });
  });

  it('"up to 1": may add none', () => {
    const g = mk({ hand: [ID], costArea: { active: 6, rested: 0 } });
    play(g, ID);
    g.act({
      type: 'pick',
      choice: {
        option: g
          .legal()
          .flatMap((a) =>
            a.type === 'pick' && typeof a.choice === 'object' && 'option' in a.choice
              ? [a.choice.option]
              : [],
          )
          .at(-1)!,
      },
    });
    expect(don(g, 'p1')).toMatchObject({ rested: 4, deck: 4 });
  });

  it('with an empty DON!! deck nothing is added', () => {
    const g = mk({ hand: [ID] });
    play(g, ID);
    expect(don(g, 'p1').deck).toBe(0);
  });
});
