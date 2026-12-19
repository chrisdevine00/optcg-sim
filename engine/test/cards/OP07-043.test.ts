/** OP07-043 Salome. */
import { describe, expect, it } from 'vitest';
import { expectDecision, none, pick, play } from './helpers.ts';
import { canPick, HANCOCK_C, KUJA_L, mk, V } from './helpers-op07g3.ts';

const ID = 'OP07-043';

describe('OP07-043 Salome', () => {
  it('[Your Turn][On Play]: an own [Boa Hancock] Character gains +2000 power this turn', () => {
    const g = mk({ hand: [ID], characters: [HANCOCK_C, V.c3] });
    play(g, ID);
    expectDecision(g, 'choose', 'p1');
    expect(canPick(g, g.find('p1', 'characters', V.c3))).toBe(false);
    pick(g, [g.find('p1', 'characters', HANCOCK_C)]);
    expect(g.power(g.find('p1', 'characters', HANCOCK_C))).toBe(3000);
  });

  it('the Leader may be the [Boa Hancock] (it is chosen by name, Leader or Character)', () => {
    const g = mk({ leader: KUJA_L, hand: [ID], characters: [HANCOCK_C] });
    play(g, ID);
    expect(canPick(g, g.leader('p1'))).toBe(true);
    pick(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(7000);
    expect(g.power(g.find('p1', 'characters', HANCOCK_C))).toBe(1000);
  });

  it('"up to 1": may choose nothing', () => {
    const g = mk({ hand: [ID], characters: [HANCOCK_C] });
    play(g, ID);
    none(g);
    expect(g.power(g.find('p1', 'characters', HANCOCK_C))).toBe(1000);
  });

  it('with no [Boa Hancock] (Salome is not one) nothing is asked', () => {
    const g = mk({ hand: [ID], characters: [V.c3] });
    play(g, ID);
    expectDecision(g, 'main', 'p1');
  });

  it("only your own cards: the opponent's [Boa Hancock] is not a candidate", () => {
    const g = mk({ hand: [ID] }, { characters: [HANCOCK_C] });
    play(g, ID);
    expectDecision(g, 'main', 'p1');
  });
});
