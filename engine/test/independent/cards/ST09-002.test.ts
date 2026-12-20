/**
 * ST09-002 Uzuki Tempura (Yellow Character, cost 4, 5000, Counter +1000, {Land of Wano}).
 * No effect text. "[Trigger] Rest up to 1 of your opponent's Characters with a cost of 2 or less and add this card
 * to your hand."
 * Official Q&A: when the [Trigger] is activated, this card is always added to your hand (it cannot be skipped).
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  at,
  attack,
  chars,
  choose,
  chooseNone,
  hand,
  kind,
  offered,
  passBlock,
  pos,
  trash,
  VN,
} from './helpers-st0109-ind-g5.ts';

const U = 'ST09-002';

/** p2 attacks p1's Leader with a 6000 Character; p1's top Life card is Tempura. Stops at the trigger decision. */
function hit(p2chars: string[]) {
  const g = pos({ life: [U, VN.c1, VN.c2] }, { characters: [VN.c4, ...p2chars] }, 'p2');
  attack(g, at(g, 'p2', 'characters', VN.c4), g.leader('p1'));
  passBlock(g);
  act(g, { type: 'endCounter' });
  return g;
}

describe('ST09-002 Uzuki Tempura', () => {
  it('[Trigger] offers only opponent Characters with cost 2 or less (cost 2 included, 3 not)', () => {
    const g = hit([VN.c1, VN.c2, VN.c3]);
    expect(kind(g)).toBe('trigger');
    act(g, { type: 'trigger', activate: true });
    expect(offered(g)).toEqual([VN.c1, VN.c2].sort());
  });

  it('rests the chosen Character', () => {
    const g = hit([VN.c1, VN.c2]);
    act(g, { type: 'trigger', activate: true });
    const target = at(g, 'p2', 'characters', VN.c2);
    expect(g.card(target).rested).toBe(false);
    choose(g, [target]);
    expect(g.card(target).rested).toBe(true);
    expect(g.card(at(g, 'p2', 'characters', VN.c1)).rested).toBe(false);
  });

  it('adds this card to your hand', () => {
    const g = hit([VN.c1]);
    act(g, { type: 'trigger', activate: true });
    choose(g, [at(g, 'p2', 'characters', VN.c1)]);
    expect(hand(g, 'p1')).toEqual([U]);
    expect(chars(g, 'p1')).toEqual([]);
    expect(trash(g, 'p1')).toEqual([]);
  });

  it('Q&A: it is added to hand even when "up to 1" targets are declined', () => {
    const g = hit([VN.c1]);
    act(g, { type: 'trigger', activate: true });
    chooseNone(g);
    expect(hand(g, 'p1')).toEqual([U]);
    expect(g.card(at(g, 'p2', 'characters', VN.c1)).rested).toBe(false);
  });

  it('with no opponent Character of cost 2 or less it is still added to hand', () => {
    const g = hit([VN.c3]);
    act(g, { type: 'trigger', activate: true });
    if (kind(g) === 'choose') chooseNone(g);
    expect(hand(g, 'p1')).toEqual([U]);
  });

  it('only 1 Character is rested', () => {
    const g = hit([VN.c1, VN.c2]);
    act(g, { type: 'trigger', activate: true });
    choose(g, [at(g, 'p2', 'characters', VN.c1)]);
    expect(g.card(at(g, 'p2', 'characters', VN.c2)).rested).toBe(false);
  });

  it('declining the [Trigger]: nothing is rested and the card still goes to hand', () => {
    const g = hit([VN.c1]);
    act(g, { type: 'trigger', activate: false });
    expect(hand(g, 'p1')).toEqual([U]);
    expect(g.card(at(g, 'p2', 'characters', VN.c1)).rested).toBe(false);
  });

  it('an already-rested Character can still be chosen (it just stays rested)', () => {
    const g = pos(
      { life: [U, VN.c1, VN.c2] },
      { characters: [VN.c4, { card: VN.c1, rested: true }] },
      'p2',
    );
    attack(g, at(g, 'p2', 'characters', VN.c4), g.leader('p1'));
    passBlock(g);
    act(g, { type: 'endCounter' });
    act(g, { type: 'trigger', activate: true });
    choose(g, [at(g, 'p2', 'characters', VN.c1)]);
    expect(g.card(at(g, 'p2', 'characters', VN.c1)).rested).toBe(true);
    expect(hand(g, 'p1')).toEqual([U]);
  });

  it('as a plain Character it has 5000 power, cost 4 and no effect', () => {
    const g = pos({ characters: [U] }, {});
    const c = g.card(at(g, 'p1', 'characters', U));
    expect(c.power).toBe(5000);
    expect(c.cost).toBe(4);
    expect(c.keywords).toEqual([]);
    expect(kind(g)).toBe('main');
  });
});
