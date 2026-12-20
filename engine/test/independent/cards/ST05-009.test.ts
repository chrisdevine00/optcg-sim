/**
 * ST05-009 Scarlet (Character, Purple, cost 2, 3000, Counter +1000, {Animal}/{FILM}/{Golden Lion Pirates}).
 * No effect text. "[Trigger] Play this card."
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  at,
  attack,
  chars,
  hand,
  kind,
  passBlock,
  playFromHand,
  pos,
  VN,
  lifeCount,
  canCounterWith,
  useCounter,
  closeCounter,
  counterStep,
} from './helpers-st0109-ind-g3.ts';

const U = 'ST05-009';

/** p2's attacker hits the Leader; p1 has Scarlet on top of Life and reaches the Trigger decision. */
function toTrigger() {
  const g = pos({ life: [U, VN.mohji, VN.mohji] }, { characters: [VN.c3] }, 'p2');
  attack(g, at(g, 'p2', 'characters', VN.c3), g.leader('p1'));
  passBlock(g);
  act(g, { type: 'endCounter' });
  return g;
}

describe('ST05-009 Scarlet', () => {
  it('[Trigger] Play this card: activated, Scarlet enters the Character area from Life', () => {
    const g = toTrigger();
    expect(kind(g)).toBe('trigger');
    act(g, { type: 'trigger', activate: true });
    expect(chars(g, 'p1')).toEqual([U]);
    expect(lifeCount(g, 'p1')).toBe(2);
    expect(hand(g)).toEqual([]);
    expect(g.power(at(g, 'p1', 'characters', U))).toBe(3000);
  });

  it('[Trigger] declined: Scarlet goes to the hand instead', () => {
    const g = toTrigger();
    act(g, { type: 'trigger', activate: false });
    expect(hand(g)).toEqual([U]);
    expect(chars(g, 'p1')).toEqual([]);
  });

  it('played from the hand it has no [On Play]: nothing is asked', () => {
    const g = pos({ hand: [U] }, {});
    playFromHand(g, U);
    expect(kind(g)).toBe('main');
    expect(chars(g, 'p1')).toEqual([U]);
  });

  it('Counter +1000: adds 1000 power to the Leader when used from hand', () => {
    const { g } = counterStep({ hand: [U] }, { characters: [VN.c3] }, VN.c3);
    const card = g.find('p1', 'hand', U);
    expect(canCounterWith(g, card)).toBe(true);
    useCounter(g, card, g.leader('p1'));
    expect(g.power(g.leader('p1'))).toBe(6000);
    closeCounter(g);
    expect(lifeCount(g, 'p1')).toBe(3);
  });
});
