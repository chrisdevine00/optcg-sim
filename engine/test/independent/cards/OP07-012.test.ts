/**
 * OP07-012 Porchemy (Character, Red, cost 2, 3000, Counter +1000, Goa Kingdom / Bluejam Pirates).
 *
 * Card text (cards/data):
 *   "[On Play] Give up to 1 of your opponent's Characters −1000 power during this turn."
 *
 * Rules relied on: "up to 1" may be none (CR 8-4-4-1); "during this turn" ends in the End Phase
 * (RL-09); power changes stack with other power changes.
 */
import { describe, expect, it } from 'vitest';
import { attack, endTurn, noDefence } from '../helpers.ts';
import {
  choiceCards,
  choose,
  chooseNone,
  game,
  kind,
  playCard,
  SC,
  sortedIds,
} from './helpers-op07-ind-g2.ts';

const ME = 'OP07-012';

function setup() {
  return game(
    { hand: [ME], costArea: { active: 2, rested: 0 }, characters: [SC.c1p3] },
    { characters: [SC.c3p5, { card: SC.c1p3, rested: true }] },
  );
}

describe('OP07-012 Porchemy: [On Play] up to 1 opposing Character −1000', () => {
  it('happy path: the chosen Character loses 1000 power, the other keeps its power', () => {
    const g = setup();
    playCard(g, ME);
    const marco = g.find('p2', 'characters', SC.c3p5);
    choose(g, [marco]);
    expect(g.power(marco)).toBe(4000);
    expect(g.power(g.find('p2', 'characters', SC.c1p3))).toBe(3000);
  });

  it('offers only the opponent’s Characters', () => {
    const g = setup();
    playCard(g, ME);
    expect(choiceCards(g)).toEqual([SC.c3p5, SC.c1p3].sort());
  });

  it('"up to 1": choosing none changes nothing', () => {
    const g = setup();
    playCard(g, ME);
    chooseNone(g);
    expect(g.power(g.find('p2', 'characters', SC.c3p5))).toBe(5000);
    expect(kind(g)).toBe('main');
  });

  it('is only −1000: rested 3000 Komachiyo at 2000 is K.O.’d by my 3000 attacker', () => {
    const g = setup();
    playCard(g, ME);
    const k = g.find('p2', 'characters', SC.c1p3);
    choose(g, [k]);
    expect(g.power(k)).toBe(2000);
    attack(g, g.find('p1', 'characters', SC.c1p3), k);
    noDefence(g);
    expect(sortedIds(g, 'p2', 'trash')).toEqual([SC.c1p3]);
  });

  it('only 1000 less: a rested 4000 Character at 3000 survives a 2000-power attacker', () => {
    const g = game(
      { hand: [ME], costArea: { active: 2, rested: 0 }, characters: ['OP07-013'] },
      { characters: [{ card: SC.c2p4, rested: true }] },
    );
    playCard(g, ME);
    const sai = g.find('p2', 'characters', SC.c2p4);
    choose(g, [sai]);
    attack(g, g.find('p1', 'characters', 'OP07-013'), sai);
    noDefence(g);
    expect(sortedIds(g, 'p2', 'characters')).toEqual([SC.c2p4]);
  });

  it('"during this turn": the reduction ends with the turn', () => {
    const g = setup();
    playCard(g, ME);
    const marco = g.find('p2', 'characters', SC.c3p5);
    choose(g, [marco]);
    endTurn(g);
    expect(g.power(marco)).toBe(5000);
  });

  it('no opposing Characters: the play resolves with nothing to choose', () => {
    const g = game({ hand: [ME], costArea: { active: 2, rested: 0 } });
    playCard(g, ME);
    if (kind(g) === 'choose') chooseNone(g);
    expect(kind(g)).toBe('main');
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([ME]);
  });

  it('two plays stack: two Porchemy on one target give −2000', () => {
    const g = game(
      { hand: [ME, ME], costArea: { active: 4, rested: 0 } },
      { characters: [SC.c3p5] },
    );
    const marco = g.find('p2', 'characters', SC.c3p5);
    playCard(g, ME);
    choose(g, [marco]);
    playCard(g, ME);
    choose(g, [marco]);
    expect(g.power(marco)).toBe(3000);
  });
});
