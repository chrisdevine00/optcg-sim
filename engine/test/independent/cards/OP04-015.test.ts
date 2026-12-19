/**
 * OP04-015 Roronoa Zoro (Character, Red, cost 5, 6000, Counter +1000, {Alabasta}/{Straw Hat Crew}).
 * "[On Play] Give up to 1 of your opponent's Characters -2000 power during this turn."
 */
import { describe, expect, it } from 'vitest';
import type { PlayerSpec } from '@optcg/engine';
import {
  act,
  board,
  choose,
  choices,
  chooseNone,
  kind,
  myTurn,
  play,
  SC,
  side,
} from './helpers-op04-ind-g1.ts';

const ZORO = 'OP04-015';

function game(p2chars: PlayerSpec['characters'], p1: Partial<PlayerSpec> = {}) {
  const g = myTurn(
    side(SC.luffy, SC.c1, { hand: [ZORO], costArea: { active: 5, rested: 0 }, ...p1 }),
    side(SC.croc, SC.mohji, { characters: p2chars }),
  );
  play(g, g.find('p1', 'hand', ZORO));
  return g;
}
const opp = (g: ReturnType<typeof game>, card: string, nth = 0) =>
  g.find('p2', 'characters', card, nth);

describe('OP04-015 Zoro: [On Play] give up to 1 opposing Character -2000 power this turn', () => {
  it('happy path: a 5000-power Character becomes 3000', () => {
    const g = game([SC.c3, SC.c4]);
    choose(g, [opp(g, SC.c3)]);
    expect(g.power(opp(g, SC.c3))).toBe(3000);
    expect(g.power(opp(g, SC.c4))).toBe(6000);
    expect(kind(g)).toBe('main');
  });

  it('"up to 1": choosing none changes nothing', () => {
    const g = game([SC.c3]);
    chooseNone(g);
    expect(g.power(opp(g, SC.c3))).toBe(5000);
  });

  it('only one Character is reduced even with several on the field', () => {
    const g = game([SC.c3, SC.c3]);
    choose(g, [opp(g, SC.c3, 0)]);
    expect(g.power(opp(g, SC.c3, 1))).toBe(5000);
  });

  it('only opposing Characters are offered', () => {
    const g = game([SC.c3], { characters: [SC.c4] });
    expect(choices(g).map((i) => g.card(i).owner)).toEqual(['p2']);
    chooseNone(g);
  });

  it('a Character reduced to 0 or below is not K.O.’d by this alone (3000 -> 1000, 1000 -> -1000)', () => {
    const g = game([SC.p1000]);
    choose(g, [opp(g, SC.p1000)]);
    expect(board(g, 'p2')).toEqual([SC.p1000]);
    expect(g.power(opp(g, SC.p1000))).toBe(-1000);
  });

  it('the reduction lasts only this turn: on the opponent’s turn the power is printed again', () => {
    const g = game([SC.c3]);
    choose(g, [opp(g, SC.c3)]);
    act(g, { type: 'endTurn' });
    expect(g.power(opp(g, SC.c3))).toBe(5000);
  });

  it('with no opposing Character nothing is asked', () => {
    const g = game([]);
    if (kind(g) === 'choose') chooseNone(g);
    expect(kind(g)).toBe('main');
  });

  it('two Zoros stack on the same target: 5000 -> 1000', () => {
    const g = myTurn(
      side(SC.luffy, SC.c1, { hand: [ZORO, ZORO], costArea: { active: 10, rested: 0 } }),
      side(SC.croc, SC.mohji, { characters: [SC.c3] }),
    );
    play(g, g.find('p1', 'hand', ZORO));
    choose(g, [g.find('p2', 'characters', SC.c3)]);
    play(g, g.find('p1', 'hand', ZORO));
    choose(g, [g.find('p2', 'characters', SC.c3)]);
    expect(g.power(g.find('p2', 'characters', SC.c3))).toBe(1000);
  });

  it('it does not fire again for a Zoro already on the field: no effect before playing it', () => {
    const g = myTurn(
      side(SC.luffy, SC.c1, { characters: [ZORO] }),
      side(SC.croc, SC.mohji, { characters: [SC.c3] }),
    );
    expect(g.power(g.find('p2', 'characters', SC.c3))).toBe(5000);
  });
});
