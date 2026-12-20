/**
 * ST09-009 Fugetsu Omusubi (Yellow Character, cost 3, 4000, Counter +1000, {Land of Wano}).
 * No effect text. "[Trigger] K.O. up to 1 of your opponent's Characters with a cost of 1 or less and add
 * this card to your hand."
 * Official Q&A: when the [Trigger] is activated, this card is always added to your hand.
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  attack,
  chars,
  choose,
  chooseNone,
  hand,
  kind,
  offeredCards,
  passBlock,
  theirs,
  trash,
  LD,
  V,
} from './helpers-st0109-ind-g6.ts';

const C = 'ST09-009';

/** p2 hits p1's Leader with a 6000 Character; p1's top Life card is Omusubi. Stops at the trigger decision. */
function hit(p2chars: string[], p1: object = {}) {
  const g = theirs(
    { leader: LD.luffy, life: [C, V.c1, V.c2], characters: [V.c3], ...p1 },
    { leader: LD.luffy, characters: [V.c4, ...p2chars] },
  );
  attack(g, g.find('p2', 'characters', V.c4), g.leader('p1'));
  passBlock(g);
  act(g, { type: 'endCounter' });
  return g;
}

describe('ST09-009 Fugetsu Omusubi', () => {
  it('[Trigger] is offered when it is the damaged Life card', () => {
    const g = hit([V.c1]);
    expect(kind(g)).toBe('trigger');
  });

  it('offers only opponent Characters with cost 1 or less (2 is not, own Characters are not)', () => {
    const g = hit([V.c1, V.c2]);
    act(g, { type: 'trigger', activate: true });
    expect(kind(g)).toBe('choose');
    expect(offeredCards(g)).toEqual([V.c1]);
  });

  it('K.O.s the chosen Character and adds this card to hand', () => {
    const g = hit([V.c1, V.c2]);
    act(g, { type: 'trigger', activate: true });
    choose(g, [g.find('p2', 'characters', V.c1)]);
    expect(chars(g, 'p2')).toEqual([V.c4, V.c2]);
    expect(trash(g, 'p2')).toEqual([V.c1]);
    expect(hand(g, 'p1')).toEqual([C]);
  });

  it('Q&A: choosing nobody ("up to 1") still adds this card to hand', () => {
    const g = hit([V.c1]);
    act(g, { type: 'trigger', activate: true });
    chooseNone(g);
    expect(chars(g, 'p2')).toEqual([V.c4, V.c1]);
    expect(hand(g, 'p1')).toEqual([C]);
  });

  it('with no cost 1 or less opponent Character the card is still added to hand', () => {
    const g = hit([V.c2]);
    act(g, { type: 'trigger', activate: true });
    if (kind(g) === 'choose') chooseNone(g);
    expect(hand(g, 'p1')).toEqual([C]);
    expect(chars(g, 'p2')).toEqual([V.c4, V.c2]);
  });

  it('only one Character is K.O.d', () => {
    const g = hit([V.c1, V.c1]);
    act(g, { type: 'trigger', activate: true });
    choose(g, [g.find('p2', 'characters', V.c1)]);
    expect(chars(g, 'p2')).toHaveLength(2);
  });

  it('declining the [Trigger]: nobody is K.O.d and the card goes to hand as normal damage', () => {
    const g = hit([V.c1]);
    act(g, { type: 'trigger', activate: false });
    expect(hand(g, 'p1')).toEqual([C]);
    expect(chars(g, 'p2')).toEqual([V.c4, V.c1]);
  });

  it('as a plain Character it is 4000 power, cost 3, with no keywords', () => {
    const g = hit([]);
    act(g, { type: 'trigger', activate: false });
    expect(g.card(g.find('p1', 'hand', C)).cost).toBe(3);
    expect(g.card(g.find('p1', 'hand', C)).power).toBe(4000);
  });
});
