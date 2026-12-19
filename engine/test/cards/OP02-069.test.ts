/** OP02-069 DEATH WINK. */
import { describe, expect, it } from 'vitest';
import { endCounter, expectDecision, hand, none, pick, trash, V } from './helpers.ts';
import { canPick, choose, counterStep, RED, trigStep, useCounter } from './helpers-op08g2.ts';

const ID = 'OP02-069';

describe('OP02-069 DEATH WINK', () => {
  it('[Counter]: +6000 power during this battle, then draws so that you have 2 cards (Q52: this card has left the hand)', () => {
    const g = counterStep({ hand: [ID] }, [], RED);
    useCounter(g, ID);
    choose(g, g.leader('p1'));
    expect(g.power(g.leader('p1'))).toBe(11000);
    expect(hand(g, 'p1')).toHaveLength(2);
    endCounter(g);
    expect(g.life('p1')).toBe(3); // 11000 stops the 7000 attacker
  });

  it('with 1 other card in hand it draws 1', () => {
    const g = counterStep({ hand: [ID, V.c1] }, [], RED);
    useCounter(g, ID);
    choose(g, g.leader('p1'));
    expect(hand(g, 'p1')).toHaveLength(2);
    expect(hand(g, 'p1')).toContain(V.c1);
  });

  it('with 3 or more cards in hand nothing is drawn and nothing is trashed (Q53)', () => {
    const g = counterStep({ hand: [ID, V.c1, V.c2, V.c3] }, [], RED);
    useCounter(g, ID);
    choose(g, g.leader('p1'));
    expect(hand(g, 'p1')).toHaveLength(3);
    expect(trash(g, 'p1')).toEqual([ID]);
  });

  it('"up to 1": with nobody chosen for the power the draw still happens', () => {
    const g = counterStep({ hand: [ID], characters: [V.c3] }, [], RED);
    useCounter(g, ID);
    none(g);
    expect(hand(g, 'p1')).toHaveLength(2);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('a Character may be the target of the +6000', () => {
    const g = counterStep({ hand: [ID], characters: [V.c3] }, [], RED);
    useCounter(g, ID);
    expect(canPick(g, g.find('p1', 'characters', V.c3))).toBe(true);
    pick(g, [g.find('p1', 'characters', V.c3)]);
    expect(g.power(g.find('p1', 'characters', V.c3))).toBe(11000);
  });

  it('[Trigger]: returns up to 1 Character with a cost of 7 or less (your own too, Q54)', () => {
    const g = trigStep(ID, { characters: [V.c2] }, [V.c7]);
    g.act({ type: 'trigger', activate: true });
    expectDecision(g, 'choose', 'p1');
    expect(canPick(g, g.find('p2', 'characters', V.c7))).toBe(true); // cost 7 is allowed
    expect(canPick(g, g.find('p1', 'characters', V.c2))).toBe(true);
    choose(g, g.find('p1', 'characters', V.c2));
    expect(hand(g, 'p1')).toContain(V.c2);
  });

});
