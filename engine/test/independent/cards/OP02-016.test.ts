/**
 * OP02-016 Magura (Character, Red, cost 1, 2000, Counter +1000, {Mountain Bandits}).
 * "[On Play] Up to 1 of your red Characters with a cost of 1 gains +3000 power during this turn."
 */
import { describe, expect, it } from 'vitest';
import type { PlayerSpec } from '@optcg/engine';
import { act } from '../helpers.ts';
import {
  choiceCards,
  choose,
  chooseNone,
  don,
  myTurn,
  play,
  SC,
  side,
} from './helpers-op02-ind-g1.ts';

const MG = 'OP02-016';

function game(
  chars: PlayerSpec['characters'] = [SC.c1],
  p2chars: PlayerSpec['characters'] = [SC.c1],
) {
  return myTurn(
    side(SC.luffy, SC.c1, { hand: [MG], characters: chars, costArea: { active: 1, rested: 0 } }),
    side(SC.croc, SC.mohji, { characters: p2chars }),
  );
}

describe('OP02-016 Magura: [On Play] a red cost-1 Character gains +3000 this turn', () => {
  it('happy path: +3000 on another red cost-1 Character', () => {
    const g = game();
    play(g, g.find('p1', 'hand', MG));
    choose(g, [g.find('p1', 'characters', SC.c1)]);
    expect(g.power(g.find('p1', 'characters', SC.c1))).toBe(6000);
  });

  it('Magura itself (red, cost 1, just played) may be chosen: 2000 -> 5000', () => {
    const g = game([]);
    play(g, g.find('p1', 'hand', MG));
    choose(g, [g.find('p1', 'characters', MG)]);
    expect(g.power(g.find('p1', 'characters', MG))).toBe(5000);
  });

  it('red Characters with another cost are not offered', () => {
    const g = game([SC.c2, SC.c1]);
    play(g, g.find('p1', 'hand', MG));
    expect(choiceCards(g).sort()).toEqual([MG, SC.c1].sort());
  });

  it('non-red cost-1 Characters are not offered', () => {
    const g = game([SC.mohji]);
    play(g, g.find('p1', 'hand', MG));
    expect(choiceCards(g)).toEqual([MG]);
  });

  it('opposing Characters are not offered', () => {
    const g = game([SC.c1], [SC.c1]);
    play(g, g.find('p1', 'hand', MG));
    expect(choiceCards(g)).toHaveLength(2);
  });

  it('"up to 1": none chosen gives no bonus', () => {
    const g = game();
    play(g, g.find('p1', 'hand', MG));
    chooseNone(g);
    expect(g.power(g.find('p1', 'characters', SC.c1))).toBe(3000);
  });

  it('only one Character is boosted', () => {
    const g = game([SC.c1, 'OP01-010']);
    play(g, g.find('p1', 'hand', MG));
    choose(g, [g.find('p1', 'characters', SC.c1)]);
    expect(g.power(g.find('p1', 'characters', 'OP01-010'))).toBe(3000);
  });

  it('the bonus ends with the turn', () => {
    const g = game();
    play(g, g.find('p1', 'hand', MG));
    choose(g, [g.find('p1', 'characters', SC.c1)]);
    act(g, { type: 'endTurn' });
    expect(g.power(g.find('p1', 'characters', SC.c1))).toBe(3000);
  });

  it('it costs 1 DON!!', () => {
    const g = game();
    play(g, g.find('p1', 'hand', MG));
    chooseNone(g);
    expect(don(g, 'p1')).toMatchObject({ active: 0, rested: 1 });
  });
});
