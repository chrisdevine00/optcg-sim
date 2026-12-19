/**
 * OP02-009 Squard (Character, Red, cost 3, 5000, {Whitebeard Pirates Allies}).
 * "[On Play] If your Leader's type includes "Whitebeard Pirates", give up to 1 of your opponent's
 * Characters -4000 power during this turn and add 1 card from the top of your Life cards to your hand."
 * Q&A (QA-OP02, OP02-009): the effect is always activated; the Life card is added even if no
 * -4000 is given (No, you cannot skip it).
 */
import { describe, expect, it } from 'vitest';
import type { PlayerSpec } from '@optcg/engine';
import { act } from '../helpers.ts';
import {
  choices,
  choose,
  chooseIfAsked,
  chooseNone,
  count,
  don,
  hand,
  kind,
  myTurn,
  play,
  SC,
  SX,
  side,
} from './helpers-op02-ind-g1.ts';

const SQ = 'OP02-009';

function game(
  p1: Partial<PlayerSpec> = {},
  leader: string = SX.newgateLeader,
  p2chars: PlayerSpec['characters'] = [SC.c1],
) {
  return myTurn(
    side(leader, SC.c1, {
      hand: [SQ],
      life: [SC.c2, SC.c3, SC.c4],
      costArea: { active: 3, rested: 0 },
      ...p1,
    }),
    side(SC.croc, SC.mohji, { characters: p2chars }),
  );
}

describe('OP02-009 Squard: [On Play] with a Whitebeard Pirates Leader, -4000 to an opposing Character and add 1 Life to hand', () => {
  it('happy path: -4000 power to the chosen opposing Character, 1 Life card to hand', () => {
    const g = game({}, SX.newgateLeader, [SC.c3]);
    play(g, g.find('p1', 'hand', SQ));
    choose(g, [g.find('p2', 'characters', SC.c3)]);
    expect(g.power(g.find('p2', 'characters', SC.c3))).toBe(1000);
    expect(count(g, 'p1', 'life')).toBe(2);
    expect(hand(g, 'p1')).toEqual([SC.c2]);
  });

  it('only opposing Characters can be chosen', () => {
    const g = game({ characters: [SC.c4] });
    play(g, g.find('p1', 'hand', SQ));
    expect(choices(g)).toEqual([g.find('p2', 'characters', SC.c1)]);
  });

  it('Leader that is not Whitebeard Pirates: nothing happens (no power change, no Life moved)', () => {
    const g = game({}, SX.strawLeader);
    play(g, g.find('p1', 'hand', SQ));
    expect(kind(g)).toBe('main');
    expect(g.power(g.find('p2', 'characters', SC.c1))).toBe(3000);
    expect(count(g, 'p1', 'life')).toBe(3);
  });

  it('Q&A: choosing no Character still adds the Life card', () => {
    const g = game();
    play(g, g.find('p1', 'hand', SQ));
    chooseNone(g);
    expect(g.power(g.find('p2', 'characters', SC.c1))).toBe(3000);
    expect(count(g, 'p1', 'life')).toBe(2);
    expect(hand(g, 'p1')).toEqual([SC.c2]);
  });

  it('Q&A: with no opposing Characters the Life card is still added', () => {
    const g = game({}, SX.newgateLeader, []);
    play(g, g.find('p1', 'hand', SQ));
    chooseIfAsked(g, []);
    if (kind(g) === 'choose') chooseNone(g);
    expect(count(g, 'p1', 'life')).toBe(2);
    expect(hand(g, 'p1')).toEqual([SC.c2]);
  });

  it('with 0 Life cards the -4000 still applies and nothing is added', () => {
    const g = game({ life: [] });
    play(g, g.find('p1', 'hand', SQ));
    choose(g, [g.find('p2', 'characters', SC.c1)]);
    expect(g.power(g.find('p2', 'characters', SC.c1))).toBe(-1000);
    expect(hand(g, 'p1')).toEqual([]);
  });

  it('a Character at 0 or less power from -4000 is not K.O.’d by the power loss alone', () => {
    const g = game({}, SX.newgateLeader, [SC.p0]);
    play(g, g.find('p1', 'hand', SQ));
    choose(g, [g.find('p2', 'characters', SC.p0)]);
    expect(g.zone('p2', 'characters')).toHaveLength(1);
  });

  it('-4000 lasts only this turn', () => {
    const g = game();
    play(g, g.find('p1', 'hand', SQ));
    choose(g, [g.find('p2', 'characters', SC.c1)]);
    act(g, { type: 'endTurn' }); // p2's turn: the "this turn" effect is over
    expect(g.power(g.find('p2', 'characters', SC.c1))).toBe(3000);
  });

  it('only 1 Life card is added, not more', () => {
    const g = game({ life: [SC.c2, SC.c3, SC.c4, SC.c5] });
    play(g, g.find('p1', 'hand', SQ));
    choose(g, [g.find('p2', 'characters', SC.c1)]);
    expect(count(g, 'p1', 'life')).toBe(3);
  });

  it('it costs 3 DON!!', () => {
    const g = game();
    play(g, g.find('p1', 'hand', SQ));
    expect(don(g, 'p1')).toMatchObject({ active: 0, rested: 3 });
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([SQ]);
  });
});
