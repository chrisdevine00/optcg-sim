/**
 * OP05-069 Trafalgar Law (Character, Purple, cost 3, 5000, no Counter, Heart Pirates).
 *
 * Card text: "[When Attacking] If your opponent has more DON!! cards on their field than you, look at
 * 5 cards from the top of your deck; reveal up to 1 [Heart Pirates] type card and add it to your
 * hand. Then, place the rest at the bottom of your deck in any order."
 */
import { describe, expect, it } from 'vitest';
import { attack } from '../helpers.ts';
import {
  choiceCards,
  choose,
  chooseNone,
  deckIds,
  fillN,
  finishIfAsked,
  handIds,
  mine,
  SC,
  settleOrder,
} from './helpers-op05-ind-g3.ts';
import { PURPLE } from './kit.ts';

const ME = 'OP05-069';
const top = [SC.g1, SC.bepo, SC.jeanBart, SC.g1, SC.c3];
function go(myDon: number, oppDon: number, oppExtra: object = {}) {
  const g = mine(
    {
      characters: [ME],
      deck: [...top, SC.heat, ...fillN(PURPLE, 10)],
      costArea: { active: myDon, rested: 0 },
    },
    { costArea: { active: oppDon, rested: 0 }, ...oppExtra },
  );
  attack(g, g.find('p1', 'characters', ME), g.leader('p2'));
  return g;
}

describe('OP05-069 Trafalgar Law', () => {
  it('opponent has more DON!!: offers the Heart Pirates cards only (Bepo, Jean Bart)', () => {
    const g = go(4, 5);
    expect(choiceCards(g)).toEqual([SC.bepo, SC.jeanBart].sort());
  });

  it('happy path: the chosen Heart Pirates card is added, the other 4 go to the bottom', () => {
    const g = go(4, 5);
    choose(g, [g.find('p1', 'deck', SC.bepo)] as never);
    settleOrder(g);
    expect(handIds(g)).toEqual([SC.bepo]);
    expect(deckIds(g)[0]).toBe(SC.heat);
    expect(deckIds(g).slice(-4).sort()).toEqual([SC.g1, SC.jeanBart, SC.g1, SC.c3].sort());
  });

  it('equal DON!! counts: no effect', () => {
    const g = go(5, 5);
    expect(choiceCards(g)).toEqual([]);
    expect(handIds(g)).toEqual([]);
    expect(deckIds(g)[0]).toBe(SC.g1);
  });

  it('opponent has fewer DON!!: no effect', () => {
    const g = go(6, 5);
    expect(choiceCards(g)).toEqual([]);
    expect(deckIds(g)[0]).toBe(SC.g1);
  });

  it('"up to 1": choosing none sends all 5 to the bottom', () => {
    const g = go(4, 5);
    chooseNone(g);
    settleOrder(g);
    expect(handIds(g)).toEqual([]);
    expect(deckIds(g)[0]).toBe(SC.heat);
  });

  it('DON!! given to the opponent cards count: 4 vs 4 in the cost area + 1 given', () => {
    const g = go(4, 4, { leader: { card: 'ST01-001', don: 1 }, donDeck: 5 });
    expect(choiceCards(g)).toEqual([SC.bepo, SC.jeanBart].sort());
  });

  it('only my DON!! cost-area plus given count for me (rested counts): 3 active + 2 rested vs 5 is equal', () => {
    const g = mine(
      {
        characters: [ME],
        deck: [...top, SC.heat, ...fillN(PURPLE, 10)],
        costArea: { active: 3, rested: 2 },
      },
      { costArea: { active: 5, rested: 0 } },
    );
    attack(g, g.find('p1', 'characters', ME), g.leader('p2'));
    expect(choiceCards(g)).toEqual([]);
  });

  it('only 5 cards are looked at: a Heart Pirates card in 6th place is not offered', () => {
    const g = mine(
      {
        characters: [ME],
        deck: [SC.g1, SC.g1, SC.g1, SC.g1, SC.g1, SC.bepo, ...fillN(PURPLE, 9)],
        costArea: { active: 1, rested: 0 },
      },
      { costArea: { active: 3, rested: 0 } },
    );
    attack(g, g.find('p1', 'characters', ME), g.leader('p2'));
    expect(choiceCards(g)).toEqual([]);
    finishIfAsked(g);
    settleOrder(g);
    expect(deckIds(g)[0]).toBe(SC.bepo);
  });
});
