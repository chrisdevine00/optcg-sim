/** EB01-049 T-Bone. */
import { describe, expect, it } from 'vitest';
import { expectDecision, none, pick, play, V } from './helpers.ts';
import { canPick, cardsIn, costMod, mk, RED_LEADER } from './helpers-eb01g2.ts';

const ID = 'EB01-049';

describe('EB01-049 T-Bone', () => {
  it('[On Play] K.O.s an opposing Character with cost 2 or less', () => {
    const g = mk({ leader: RED_LEADER, hand: [ID] }, { characters: [V.c2, V.c3, V.c1] });
    play(g, ID);
    expect(canPick(g, g.find('p2', 'characters', V.c2))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c1))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c3))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c2)]);
    expect(cardsIn(g, 'p2', 'characters')).toEqual([V.c3, V.c1]);
  });

  it('reads the current cost', () => {
    const g = mk({ leader: RED_LEADER, hand: [ID] }, { characters: [V.c3, V.c2] });
    costMod(g, g.find('p2', 'characters', V.c3), -1);
    costMod(g, g.find('p2', 'characters', V.c2), 1);
    play(g, ID);
    expect(canPick(g, g.find('p2', 'characters', V.c3))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c2))).toBe(false);
  });

  it('"up to 1": may K.O. nothing', () => {
    const g = mk({ leader: RED_LEADER, hand: [ID] }, { characters: [V.c1] });
    play(g, ID);
    none(g);
    expect(cardsIn(g, 'p2', 'characters')).toEqual([V.c1]);
    expectDecision(g, 'main', 'p1');
  });

  it('your own Characters are never targets', () => {
    const g = mk({ leader: RED_LEADER, hand: [ID], characters: [V.c1] }, { characters: [V.c2] });
    play(g, ID);
    expect(canPick(g, g.find('p1', 'characters', V.c1))).toBe(false);
  });

  it('with no legal target the effect ends at once', () => {
    const g = mk({ leader: RED_LEADER, hand: [ID] }, { characters: [V.c5] });
    play(g, ID);
    expectDecision(g, 'main', 'p1');
  });
});
