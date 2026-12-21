/**
 * EB05-031 Vinsmoke Reiju (Purple Character, cost 4, 5000, Counter +1000, {The Vinsmoke Family}/{GERMA 66}).
 * "[On Play] DON!! −1: If your Leader has the {The Vinsmoke Family} type, trash 10 cards from the top of your deck.
 *  [Activate: Main] You may trash this Character: If your opponent has a Character with 8000 base
 *  power or more, add up to 4 DON!! cards as active from your DON!! deck."
 */
import { queries } from '@optcg/engine';
import { describe, expect, it } from 'vitest';
import {
  act,
  activate,
  activeDon,
  at,
  atMain,
  chars,
  choose,
  deck,
  HL,
  kind,
  LD,
  playFromHand,
  pos,
  type Side,
  settleYes,
  times,
  trash,
  VN,
} from './helpers-held-ind-gA.ts';
import { takeMost } from '../helpers.ts';

const REIJU = 'EB05-031';
const fieldDon = (g: ReturnType<typeof pos>, p: 'p1' | 'p2' = 'p1') => {
  const d = queries.don(g.state, p);
  return d.active + d.rested + d.given;
};

describe('EB05-031 Vinsmoke Reiju: [On Play]', () => {
  const play = (leader: string, deckSize = 15) => {
    const g = pos({ leader, hand: [REIJU], deck: times(deckSize, VN.gordon) });
    playFromHand(g, REIJU);
    return g;
  };

  it('DON!! -1 with a {The Vinsmoke Family} Leader: trash 10 cards from the top of the deck', () => {
    const g = play(HL.vinsmoke);
    expect(kind(g)).toBe('optional');
    settleYes(g, 'p1');
    expect(trash(g)).toHaveLength(10);
    expect(deck(g)).toHaveLength(5);
    // The DON!! -1 returned one DON!! to the DON!! deck.
    expect(fieldDon(g)).toBe(9);
  });

  it('the 10 trashed cards are the top 10 of the deck', () => {
    const top = ['OP01-023', 'OP01-018', 'OP02-006'];
    const g = pos({
      leader: HL.vinsmoke,
      hand: [REIJU],
      deck: [...top, ...times(12, VN.gordon)],
    });
    playFromHand(g, REIJU);
    settleYes(g, 'p1');
    expect(trash(g)).toHaveLength(10);
    expect(trash(g)).toEqual(expect.arrayContaining(top));
    expect(deck(g)).toEqual(times(5, VN.gordon));
  });

  it('declining the DON!! -1 cost: nothing is trashed and no DON!! is returned', () => {
    const g = play(HL.vinsmoke);
    act(g, { type: 'optional', accept: false });
    expect(trash(g)).toEqual([]);
    expect(deck(g)).toHaveLength(15);
    expect(fieldDon(g)).toBe(10);
    expect(atMain(g)).toBe(true);
  });

  it('a Leader without the {The Vinsmoke Family} type: no cards are trashed', () => {
    const g = play(LD.luffy);
    settleYes(g, 'p1');
    expect(trash(g)).toEqual([]);
    expect(deck(g)).toHaveLength(15);
  });

  it('a deck of fewer than 10 cards: all of it is trashed', () => {
    const g = play(HL.vinsmoke, 6);
    settleYes(g, 'p1');
    expect(deck(g)).toHaveLength(0);
    expect(trash(g)).toHaveLength(6);
  });

  it('the DON!! -1 may return one of the rested DON!! that just paid the cost', () => {
    // Cost 4 paid from exactly 4 DON!!: all 4 are rested, one of them is returned.
    const g = pos({
      leader: HL.vinsmoke,
      hand: [REIJU],
      deck: times(15, VN.gordon),
      costArea: { active: 4, rested: 0 },
    });
    playFromHand(g, REIJU);
    settleYes(g, 'p1');
    expect(trash(g)).toHaveLength(10);
    expect(fieldDon(g)).toBe(3);
  });
});

describe('EB05-031 Vinsmoke Reiju: [Activate: Main]', () => {
  const setup = (p2chars: Side['characters'], donDeckCost = 2, extra = {}) =>
    pos(
      { characters: [REIJU], costArea: { active: donDeckCost, rested: 0 }, ...extra },
      { characters: p2chars, costArea: { active: 8, rested: 0 } },
    );
  const reiju = (g: ReturnType<typeof pos>) => at(g, 'p1', 'characters', REIJU);

  it('opponent has an 8000 base power Character: trash this, add 4 active DON!!', () => {
    const g = setup([VN.c6]); // Thatch 8000
    activate(g, reiju(g));
    takeMost(g);
    expect(chars(g)).toEqual([]);
    expect(trash(g)).toEqual([REIJU]);
    expect(activeDon(g, 'p1')).toBe(2 + 4);
    expect(queries.don(g.state, 'p1').deck).toBe(8 - 4);
  });

  it('a 10000 power Character counts too (8000 or more)', () => {
    const g = setup([VN.c8]);
    activate(g, reiju(g));
    takeMost(g);
    expect(activeDon(g, 'p1')).toBe(6);
  });

  it('7000 base power is not enough: Reiju is trashed (the cost) but no DON!! is added', () => {
    const g = setup([VN.c5]); // Kingdew 7000
    activate(g, reiju(g));
    takeMost(g);
    expect(trash(g)).toEqual([REIJU]);
    expect(activeDon(g, 'p1')).toBe(2);
  });

  it('BASE power: an 8000 Character shrunk to 5000 this turn still counts', () => {
    // Lindbergh (ST35-002, cost 4): [On Play] give up to 1 opponent Character -3000 power this turn.
    const g = pos(
      { hand: ['ST35-002'], characters: [REIJU], costArea: { active: 6, rested: 0 } },
      { characters: [VN.c6] },
    );
    playFromHand(g, 'ST35-002');
    choose(g, [at(g, 'p2', 'characters', VN.c6)]);
    expect(g.power(at(g, 'p2', 'characters', VN.c6))).toBe(5000);
    activate(g, reiju(g));
    takeMost(g);
    expect(trash(g)).toEqual([REIJU]);
    expect(activeDon(g, 'p1')).toBe(2 + 4);
  });

  it("only the opponent's Characters count: your own 8000 Character does not", () => {
    const g = setup([VN.c3], 2, { characters: [REIJU, VN.c6] });
    activate(g, reiju(g));
    takeMost(g);
    expect(activeDon(g, 'p1')).toBe(2);
  });

  it('"up to 4": with only 2 DON!! cards left in the DON!! deck, adds 2', () => {
    // 8 on the field of 10 leaves 2 in the DON!! deck.
    const g = setup([VN.c6], 8);
    activate(g, reiju(g));
    takeMost(g);
    expect(activeDon(g, 'p1')).toBe(8 + 2);
    expect(queries.don(g.state, 'p1').deck).toBe(0);
  });
});
