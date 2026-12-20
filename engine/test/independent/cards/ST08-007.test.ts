/**
 * ST08-007 Nefeltari Vivi (Black Character, cost 3, 1000, Counter +1000, {Alabasta}).
 * "[Blocker] [Trigger] Play this card."
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  at,
  attack,
  blockWith,
  canCounterWith,
  chars,
  hand,
  kind,
  passBlock,
  pos,
  useCounter,
  VN,
} from './helpers-st0109-ind-g5.ts';

const U = 'ST08-007';

describe('ST08-007 Nefeltari Vivi', () => {
  it('[Blocker]: can redirect an attack on the Leader, taking it so the Leader keeps its Life', () => {
    const g = pos({ characters: [U] }, { characters: [VN.c3] }, 'p2');
    attack(g, at(g, 'p2', 'characters', VN.c3), g.leader('p1'));
    expect(
      g.legal().some((a) => a.type === 'block' && a.blocker === at(g, 'p1', 'characters', U)),
    ).toBe(true);
    blockWith(g, at(g, 'p1', 'characters', U));
    expect(g.life('p1')).toBe(3);
  });

  it("with 1000 power it is K.O.'d by a 5000 attacker when blocking", () => {
    const g = pos({ characters: [U] }, { characters: [VN.c3] }, 'p2');
    attack(g, at(g, 'p2', 'characters', VN.c3), g.leader('p1'));
    blockWith(g, at(g, 'p1', 'characters', U));
    expect(chars(g, 'p1')).toEqual([]);
  });

  it('a rested Vivi cannot block', () => {
    const g = pos({ characters: [{ card: U, rested: true }] }, { characters: [VN.c3] }, 'p2');
    attack(g, at(g, 'p2', 'characters', VN.c3), g.leader('p1'));
    expect(g.legal().some((a) => a.type === 'block' && a.blocker !== null)).toBe(false);
  });

  it('[Trigger] Play this card: activating it plays Vivi from Life onto the field', () => {
    const g = pos({ life: [U, VN.c1, VN.c2] }, { characters: [VN.c4] }, 'p2');
    attack(g, at(g, 'p2', 'characters', VN.c4), g.leader('p1'));
    passBlock(g);
    act(g, { type: 'endCounter' });
    expect(kind(g)).toBe('trigger');
    act(g, { type: 'trigger', activate: true });
    expect(chars(g, 'p1')).toEqual([U]);
    expect(hand(g, 'p1')).toEqual([]);
    expect(g.life('p1')).toBe(2);
  });

  it('[Trigger] declined: Vivi goes to hand and is not played', () => {
    const g = pos({ life: [U, VN.c1, VN.c2] }, { characters: [VN.c4] }, 'p2');
    attack(g, at(g, 'p2', 'characters', VN.c4), g.leader('p1'));
    passBlock(g);
    act(g, { type: 'endCounter' });
    act(g, { type: 'trigger', activate: false });
    expect(chars(g, 'p1')).toEqual([]);
    expect(hand(g, 'p1')).toEqual([U]);
  });

  it('a Vivi played by [Trigger] enters active, so it is a usable [Blocker] vs the second hit of a later attack', () => {
    const g = pos({ life: [U, VN.c1, VN.c2] }, { characters: [VN.c4, VN.c3] }, 'p2');
    attack(g, at(g, 'p2', 'characters', VN.c4), g.leader('p1'));
    passBlock(g);
    act(g, { type: 'endCounter' });
    act(g, { type: 'trigger', activate: true });
    expect(g.card(at(g, 'p1', 'characters', U)).rested).toBe(false);
    attack(g, at(g, 'p2', 'characters', VN.c3), g.leader('p1'));
    expect(
      g.legal().some((a) => a.type === 'block' && a.blocker === at(g, 'p1', 'characters', U)),
    ).toBe(true);
  });

  it('Counter +1000 from hand: 5000 attacker vs 5000 Leader fails against the boosted 6000', () => {
    const g = pos({ hand: [U] }, { characters: [VN.c3] }, 'p2');
    attack(g, at(g, 'p2', 'characters', VN.c3), g.leader('p1'));
    passBlock(g);
    expect(canCounterWith(g, at(g, 'p1', 'hand', U))).toBe(true);
    useCounter(g, at(g, 'p1', 'hand', U), g.leader('p1'));
    expect(g.power(g.leader('p1'))).toBe(6000);
    act(g, { type: 'endCounter' });
    expect(g.life('p1')).toBe(3);
  });

  it('stats: cost 3, 1000 power', () => {
    const g = pos({ characters: [U] }, {});
    const c = g.card(at(g, 'p1', 'characters', U));
    expect(c.cost).toBe(3);
    expect(c.power).toBe(1000);
  });
});
