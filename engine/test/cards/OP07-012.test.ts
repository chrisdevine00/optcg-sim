/** OP07-012 Porchemy. */
import { describe, expect, it } from 'vitest';
import { at, choices, expectDecision, mk, none, pick, play, V } from './helpers-op07g2.ts';

const ID = 'OP07-012';

describe('OP07-012 Porchemy', () => {
  it('[On Play]: gives up to 1 opposing Character -1000 power during this turn', () => {
    const g = mk({ hand: [ID], characters: [V.c1] }, { characters: [V.c3, V.c4] });
    play(g, ID);
    expectDecision(g, 'choose', 'p1');
    expect(choices(g)).toHaveLength(2); // opposing Characters only
    pick(g, [at(g, 'p2', 'characters', V.c3)]);
    expect(g.power(at(g, 'p2', 'characters', V.c3))).toBe(4000);
    expect(g.power(at(g, 'p2', 'characters', V.c4))).toBe(6000);
    g.act({ type: 'endTurn' });
    expect(g.power(at(g, 'p2', 'characters', V.c3))).toBe(5000);
  });

  it('"up to 1": may choose nothing', () => {
    const g = mk({ hand: [ID] }, { characters: [V.c3] });
    play(g, ID);
    none(g);
    expect(g.power(at(g, 'p2', 'characters', V.c3))).toBe(5000);
  });

  it('can lower a Character to 0 and below', () => {
    const g = mk({ hand: [ID] }, { characters: ['OP07-012'] });
    play(g, ID);
    pick(g, [at(g, 'p2', 'characters', 'OP07-012')]);
    expect(g.power(at(g, 'p2', 'characters', 'OP07-012'))).toBe(2000);
  });
});
