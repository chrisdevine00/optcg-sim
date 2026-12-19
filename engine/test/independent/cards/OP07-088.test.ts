/**
 * OP07-088 Hattori (Character, Black, cost 1, power 0, Counter +2000, types Animal / CP0).
 *
 * Card text (cards/data):
 *   "[Your Turn] [On Play] Up to 1 of your [Rob Lucci] cards gains +2000 power during this turn."
 *
 * Rules relied on: "up to" allows 0 (CR 8-4-4-1); "during this turn" ends with the turn; a card
 * named [Rob Lucci] includes the Leader OP07-079 and the Character OP07-093.
 * Official Q&A Q21: the [On Play] only works on your own turn, and the [Your Turn] condition is
 * not itself an effect that gives a further +2000.
 */
import { describe, expect, it } from 'vitest';
import { attack, decision, endTurn, passBlock, play } from '../helpers.ts';
import { choiceCards, choose, chooseNone, count, useCounter } from './kit.ts';
import { C, LD, mine, theirs } from './helpers-op07-ind-g4.ts';
import { VAN } from './kit.ts';

const hand = { hand: [C.hattori], costArea: { active: 1, rested: 0 } };

describe('OP07-088 Hattori: [Your Turn] [On Play] +2000 to a Rob Lucci', () => {
  it('happy path: the Rob Lucci Leader gains +2000 this turn', () => {
    const g = mine(hand);
    play(g, g.find('p1', 'hand', C.hattori));
    choose(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(7000);
  });

  it('a Rob Lucci Character (OP07-093) can be the target', () => {
    const g = mine({ ...hand, characters: [C.lucciChar] });
    play(g, g.find('p1', 'hand', C.hattori));
    const lucci = g.find('p1', 'characters', C.lucciChar);
    choose(g, [lucci]);
    expect(g.power(lucci)).toBe(8000);
  });

  it('only your own cards named Rob Lucci are offered (not Hattori, not other cards, not the opponent’s Lucci)', () => {
    const g = mine(
      { ...hand, characters: [C.lucciChar, VAN.marco] },
      { characters: [C.lucciChar] },
    );
    play(g, g.find('p1', 'hand', C.hattori));
    expect(choiceCards(g).sort()).toEqual([LD.lucci, C.lucciChar].sort());
  });

  it('"up to 1": at most one is chosen', () => {
    const g = mine({ ...hand, characters: [C.lucciChar] });
    play(g, g.find('p1', 'hand', C.hattori));
    expect(decision(g)?.max).toBe(1);
  });

  it('CR 8-4-4-1: choosing none changes no power', () => {
    const g = mine(hand);
    play(g, g.find('p1', 'hand', C.hattori));
    chooseNone(g);
    expect(g.power(g.leader('p1'))).toBe(5000);
    expect(decision(g)).toMatchObject({ kind: 'main', player: 'p1' });
  });

  it('with no [Rob Lucci] of yours, nothing is chosen and the play completes', () => {
    const g = mine(hand, {}, 'ST01-001');
    play(g, g.find('p1', 'hand', C.hattori));
    expect(count(g, 'p1', 'characters')).toBe(1);
    expect(decision(g)).toMatchObject({ kind: 'main' });
  });

  it('Q21: played on your turn it gives +2000 once, not a further +2000 from [Your Turn]', () => {
    const g = mine(hand);
    play(g, g.find('p1', 'hand', C.hattori));
    choose(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).not.toBe(9000);
    expect(g.power(g.leader('p1'))).toBe(7000);
  });

  it('"during this turn": the +2000 is gone once the turn ends', () => {
    const g = mine(hand);
    play(g, g.find('p1', 'hand', C.hattori));
    choose(g, [g.leader('p1')]);
    endTurn(g);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('Hattori has 0 power on the field and a +2000 Counter from hand', () => {
    const g = theirs({ hand: [C.hattori] });
    attack(g, g.leader('p2'), g.leader('p1'));
    passBlock(g);
    useCounter(g, g.find('p1', 'hand', C.hattori), g.leader('p1'));
    expect(g.power(g.leader('p1'))).toBe(7000);
  });
});
