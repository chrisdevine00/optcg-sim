/** EB01-054 Gan.Fall. */
import { describe, expect, it } from 'vitest';
import { expectDecision, none, pick, play, V } from './helpers.ts';
import { canPick, cardsIn, costMod, mk, RED_LEADER } from './helpers-eb01g2.ts';

const ID = 'EB01-054';

describe('EB01-054 Gan.Fall', () => {
  it('has [Blocker]', () => {
    const g = mk({ leader: RED_LEADER, hand: [ID] }, { life: [V.c1] });
    const id = play(g, ID);
    expect(g.card(id).keywords).toContain('Blocker');
  });

  it('[On Play] with the opponent at 1 Life: K.O.s a Character with cost 3 or less', () => {
    const g = mk({ leader: RED_LEADER, hand: [ID] }, { life: [V.c1], characters: [V.c3, V.c4] });
    play(g, ID);
    expect(canPick(g, g.find('p2', 'characters', V.c3))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c4))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c3)]);
    expect(cardsIn(g, 'p2', 'characters')).toEqual([V.c4]);
  });

  it('with 0 Life it also applies', () => {
    const g = mk({ leader: RED_LEADER, hand: [ID] }, { life: [], characters: [V.c2] });
    play(g, ID);
    pick(g, [g.find('p2', 'characters', V.c2)]);
    expect(cardsIn(g, 'p2', 'characters')).toEqual([]);
  });

  it('with 2 or more Life nothing happens, and your own Life does not count', () => {
    const g = mk(
      { leader: RED_LEADER, hand: [ID], life: [V.c1] },
      { life: [V.c1, V.c2], characters: [V.c2] },
    );
    play(g, ID);
    expectDecision(g, 'main', 'p1');
    expect(cardsIn(g, 'p2', 'characters')).toEqual([V.c2]);
  });

  it('"up to 1" and the current cost', () => {
    const g = mk({ leader: RED_LEADER, hand: [ID] }, { life: [V.c1], characters: [V.c4, V.c2] });
    costMod(g, g.find('p2', 'characters', V.c4), -1);
    costMod(g, g.find('p2', 'characters', V.c2), 2);
    play(g, ID);
    expect(canPick(g, g.find('p2', 'characters', V.c4))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c2))).toBe(false);
    none(g);
    expect(cardsIn(g, 'p2', 'characters')).toEqual([V.c4, V.c2]);
  });
});
