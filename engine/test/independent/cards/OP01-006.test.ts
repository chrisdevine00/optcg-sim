/**
 * OP01-006 Otama (Character, Red, cost 1, 0 power, Counter +2000, {Land of Wano}).
 * "[On Play] Give up to 1 of your opponent's Characters -2000 power during this turn."
 */
import { describe, expect, it } from 'vitest';
import {
  attack,
  choiceCards,
  choose,
  chooseNone,
  endTurn,
  kind,
  myTurn,
  noDefence,
  play,
  rested,
  SG,
  side,
  count,
} from './helpers-op01-ind-g1.ts';

const O = 'OP01-006';

function game(opp: (string | object)[], mine: (string | object)[] = []) {
  return myTurn(
    side(SG.redLeader, SG.red1, {
      hand: [O],
      characters: mine as never,
      costArea: { active: 1, rested: 0 },
    }),
    side(SG.blueLeader, SG.blue1, { characters: opp as never }),
  );
}

describe('OP01-006 Otama: [On Play] give up to 1 opposing Character -2000 power this turn', () => {
  it('a 5000 Character becomes 3000', () => {
    const g = game([SG.blue3]);
    play(g, g.find('p1', 'hand', O));
    choose(g, [g.find('p2', 'characters', SG.blue3)]);
    expect(g.power(g.find('p2', 'characters', SG.blue3))).toBe(3000);
  });

  it('only 1 Character is weakened when several are on the field', () => {
    const g = game([SG.blue3, SG.blue4]);
    play(g, g.find('p1', 'hand', O));
    choose(g, [g.find('p2', 'characters', SG.blue3)]);
    expect(g.power(g.find('p2', 'characters', SG.blue3))).toBe(3000);
    expect(g.power(g.find('p2', 'characters', SG.blue4))).toBe(6000);
  });

  it('"up to 1": choosing none changes nothing', () => {
    const g = game([SG.blue3]);
    play(g, g.find('p1', 'hand', O));
    chooseNone(g);
    expect(g.power(g.find('p2', 'characters', SG.blue3))).toBe(5000);
  });

  it('only opposing Characters can be chosen (not my own Characters, not Leaders)', () => {
    const g = game([SG.blue3], [SG.red3]);
    play(g, g.find('p1', 'hand', O));
    expect(choiceCards(g)).toEqual([SG.blue3]);
  });

  it('a rested Character can be chosen too', () => {
    const g = game([rested(SG.blue3)]);
    play(g, g.find('p1', 'hand', O));
    choose(g, [g.find('p2', 'characters', SG.blue3)]);
    expect(g.power(g.find('p2', 'characters', SG.blue3))).toBe(3000);
  });

  it('with no opposing Character it just resolves: Otama is on the field and the game goes on', () => {
    const g = game([]);
    play(g, g.find('p1', 'hand', O));
    if (kind(g) === 'choose') chooseNone(g);
    expect(count(g, 'p1', 'characters')).toBe(1);
    expect(kind(g)).toBe('main');
  });

  it('the reduction matters in battle: my 3000 Character K.O.s a rested 5000 one reduced to 3000', () => {
    const g = game([rested(SG.blue3)], [SG.red1]);
    play(g, g.find('p1', 'hand', O));
    choose(g, [g.find('p2', 'characters', SG.blue3)]);
    attack(g, g.find('p1', 'characters', SG.red1), g.find('p2', 'characters', SG.blue3));
    noDefence(g);
    expect(count(g, 'p2', 'characters')).toBe(0);
  });

  it('without the effect the same attack fails (control)', () => {
    const g = game([rested(SG.blue3)], [SG.red1]);
    attack(g, g.find('p1', 'characters', SG.red1), g.find('p2', 'characters', SG.blue3));
    noDefence(g);
    expect(count(g, 'p2', 'characters')).toBe(1);
  });

  it('the -2000 lasts only this turn', () => {
    const g = game([SG.blue3]);
    const t = g.find('p2', 'characters', SG.blue3);
    play(g, g.find('p1', 'hand', O));
    choose(g, [t]);
    expect(g.power(t)).toBe(3000);
    endTurn(g);
    expect(g.power(t)).toBe(5000);
  });
});
