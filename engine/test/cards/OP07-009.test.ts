/** OP07-009 Dogura & Magura. */
import { describe, expect, it } from 'vitest';
import { at, choices, expectDecision, mk, none, pick, play, RED1, V } from './helpers-op07g2.ts';

const ID = 'OP07-009';
const start = (chars: string[] = [RED1, V.c1, V.c2]) => {
  const g = mk({ hand: [ID], characters: chars });
  play(g, ID);
  return g;
};

describe('OP07-009 Dogura & Magura', () => {
  it('[On Play]: a red Character with a cost of 1 gains [Double Attack] during this turn', () => {
    const g = start();
    expectDecision(g, 'choose', 'p1');
    // Only the red cost-1 Character: not the purple cost-1 or cost-2 ones, nor Dogura & Magura (cost 2).
    expect(choices(g)).toEqual([at(g, 'p1', 'characters', RED1)]);
    pick(g, [at(g, 'p1', 'characters', RED1)]);
    expect(g.card(at(g, 'p1', 'characters', RED1)).keywords).toContain('Double Attack');
    expect(g.card(at(g, 'p1', 'characters', V.c1)).keywords).not.toContain('Double Attack');
  });

  it('the keyword lasts during this turn only', () => {
    const g = start();
    pick(g, [at(g, 'p1', 'characters', RED1)]);
    g.act({ type: 'endTurn' });
    expect(g.card(at(g, 'p1', 'characters', RED1)).keywords).not.toContain('Double Attack');
  });

  it('"up to 1": may be declined', () => {
    const g = start();
    none(g);
    expect(g.card(at(g, 'p1', 'characters', RED1)).keywords).not.toContain('Double Attack');
  });

  it('with no red cost-1 Character there is no target', () => {
    const g = start([V.c1, V.c3]);
    expectDecision(g, 'main', 'p1');
  });
});
