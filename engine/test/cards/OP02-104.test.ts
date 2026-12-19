/** OP02-104 Sentomaru. */
import { describe, expect, it } from 'vitest';
import { hand } from './helpers.ts';
import { trigStep } from './helpers-op02g5.ts';

const ID = 'OP02-104';

describe('OP02-104 Sentomaru', () => {
  it('[Trigger]: plays this card', () => {
    const g = trigStep(ID, {}, []);
    g.act({ type: 'trigger', activate: true });
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([ID]);
    expect(hand(g, 'p1')).not.toContain(ID);
  });

  it('declining the [Trigger] adds it to the hand and plays nothing', () => {
    const g = trigStep(ID, {}, []);
    g.act({ type: 'trigger', activate: false });
    expect(g.zone('p1', 'characters')).toHaveLength(0);
    expect(hand(g, 'p1')).toContain(ID);
  });
});
