/** EB01-042 Scarlet. */
import { describe, expect, it } from 'vitest';
import { accept, expectDecision, hand, none, pick, trash, V } from './helpers.ts';
import { activate, canPick, cardsIn, DR3, ENEL7, mk, RED_LEADER } from './helpers-eb01g2.ts';

const ID = 'EB01-042';
const CUB = 'OP10-044'; // {Dressrosa} cost 1: [On Play] rest a Dressrosa Leader: return a cost-1-or-less Character
const KYROS_LEADER = 'EB01-040';

describe('EB01-042 Scarlet', () => {
  it('[Activate: Main] trash this Character: plays a {Dressrosa} Character (cost 3 or less) rested, then -2 cost', () => {
    const g = mk(
      { leader: RED_LEADER, characters: [ID], hand: [DR3, V.c3, ENEL7] },
      { characters: [V.c5] },
    );
    activate(g, g.find('p1', 'characters', ID), 'activate');
    expect(canPick(g, g.find('p1', 'hand', DR3))).toBe(true);
    expect(canPick(g, g.find('p1', 'hand', V.c3))).toBe(false); // not {Dressrosa}
    pick(g, [g.find('p1', 'hand', DR3)]);
    pick(g, [g.find('p2', 'characters', V.c5)]);
    expect(trash(g, 'p1')).toEqual([ID]);
    expect(cardsIn(g, 'p1', 'characters')).toEqual([DR3]);
    expect(g.card(g.find('p1', 'characters', DR3)).rested).toBe(true);
    expect(g.card(g.find('p2', 'characters', V.c5)).cost).toBe(3);
  });

  it('cost 3 or less and other than [Scarlet]: a cost-5 Dressrosa card and another Scarlet are not targets', () => {
    const g = mk({ leader: RED_LEADER, characters: [ID], hand: [ID, 'EB03-030', DR3] });
    activate(g, g.find('p1', 'characters', ID), 'activate');
    expect(canPick(g, g.find('p1', 'hand', ID))).toBe(false);
    expect(canPick(g, g.find('p1', 'hand', 'EB03-030'))).toBe(false);
    expect(canPick(g, g.find('p1', 'hand', DR3))).toBe(true);
  });

  it('"up to 1" on both: play nothing and give the -2 anyway ("Then" is a plain sequence)', () => {
    const g = mk({ leader: RED_LEADER, characters: [ID], hand: [DR3] }, { characters: [V.c5] });
    activate(g, g.find('p1', 'characters', ID), 'activate');
    none(g);
    pick(g, [g.find('p2', 'characters', V.c5)]);
    expect(cardsIn(g, 'p1', 'characters')).toEqual([]);
    expect(hand(g, 'p1')).toEqual([DR3]);
    expect(g.card(g.find('p2', 'characters', V.c5)).cost).toBe(3);
    expectDecision(g, 'main', 'p1');
  });

  it("QA-EB01 Q16: the played Character's [On Play] sees the -2 cost (cost 3 becomes 1 and can be returned)", () => {
    const g = mk(
      { leader: KYROS_LEADER, characters: [ID], hand: [CUB] },
      { characters: [V.c3, V.c4] },
    );
    activate(g, g.find('p1', 'characters', ID), 'activate');
    pick(g, [g.find('p1', 'hand', CUB)]);
    pick(g, [g.find('p2', 'characters', V.c3)]);
    // the played card's [On Play] resolves now, after the whole effect
    accept(g);
    expect(canPick(g, g.find('p2', 'characters', V.c3))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c4))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c3)]);
    expect(cardsIn(g, 'p2', 'characters')).toEqual([V.c4]);
  });

  it('the cost is the Character itself: it is trashed even with nothing to play', () => {
    const g = mk({ leader: RED_LEADER, characters: [ID], hand: [] });
    activate(g, g.find('p1', 'characters', ID), 'activate');
    expect(trash(g, 'p1')).toEqual([ID]);
  });
});
