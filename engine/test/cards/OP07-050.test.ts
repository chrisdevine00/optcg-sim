/** OP07-050 Boa Sandersonia. */
import { describe, expect, it } from 'vitest';
import { expectDecision, hand, none, pick, play } from './helpers.ts';
import { AMAZON, canPick, ids, KUJA_L, mk, V } from './helpers-op07g3.ts';

const ID = 'OP07-050';

describe('OP07-050 Boa Sandersonia', () => {
  it("[On Play] with 2 or more {Amazon Lily}/{Kuja Pirates} Characters: returns up to 1 of the opponent's Characters with a cost of 3 or less", () => {
    const g = mk({ hand: [ID], characters: [AMAZON] }, { characters: [V.c3, V.c4] });
    play(g, ID);
    expectDecision(g, 'choose', 'p1');
    expect(canPick(g, g.find('p2', 'characters', V.c4))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c3)]);
    expect(hand(g, 'p2')).toEqual([V.c3]);
    expect(ids(g, 'p2', 'characters')).toEqual([V.c4]);
  });

  it('Sandersonia counts herself, but alone she is not enough', () => {
    const g = mk({ hand: [ID] }, { characters: [V.c3] });
    play(g, ID);
    expectDecision(g, 'main', 'p1');
    expect(ids(g, 'p2', 'characters')).toEqual([V.c3]);
  });

  it('the Leader does not count (only Characters on the field), nor do Characters of other types', () => {
    const g = mk({ leader: KUJA_L, hand: [ID], characters: [V.c2] }, { characters: [V.c3] });
    play(g, ID);
    expectDecision(g, 'main', 'p1');
    expect(ids(g, 'p2', 'characters')).toEqual([V.c3]);
  });

  it('"up to 1": may return nothing; only opponent Characters are candidates', () => {
    const g = mk({ hand: [ID], characters: [AMAZON, V.c2] }, { characters: [V.c3] });
    play(g, ID);
    expect(canPick(g, g.find('p1', 'characters', V.c2))).toBe(false);
    none(g);
    expect(ids(g, 'p2', 'characters')).toEqual([V.c3]);
  });
});
