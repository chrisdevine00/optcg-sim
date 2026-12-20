/**
 * OP01-082 Monet (Blue Character, cost 2, 3000, Counter +1000, {Donquixote Pirates}/{Punk Hazard}).
 * Card text: none (a vanilla Character).
 */
import { withAbilities } from '../../../src/testing.ts';
import { describe, expect, it } from 'vitest';
import {
  act,
  at,
  atMain,
  attack,
  C4,
  chars,
  endBattle,
  kind,
  playFromHand,
  pos,
  restedDon,
  useCounter,
  VN,
  hand,
} from './helpers-op01-ind-g4.ts';

const U = C4.monet;

describe('OP01-082 Monet', () => {
  it('plays for its cost of 2 and asks nothing', () => {
    const g = pos({ hand: [U] });
    playFromHand(g, U);
    expect(chars(g, 'p1')).toEqual([U]);
    expect(restedDon(g, 'p1')).toBe(2);
    expect(atMain(g, 'p1')).toBe(true);
  });

  it('has 3000 power', () => {
    const g = pos({ characters: [U] });
    expect(g.power(at(g, 'p1', 'characters', U))).toBe(3000);
  });

  it('can declare an attack on the opponent’s Leader (the Block Step follows)', () => {
    const g = pos({ characters: [U] }, { leader: 'ST01-001' });
    attack(g, at(g, 'p1', 'characters', U), g.leader('p2'));
    expect(kind(g)).toBe('block');
  });

  it('loses a battle to a 4000 power Character and is K.O.’d with no effect', () => {
    const g = pos({ characters: [{ card: U, rested: true }] }, { characters: [VN.c2] }, 'p2');
    attack(g, at(g, 'p2', 'characters', VN.c2), at(g, 'p1', 'characters', U));
    endBattle(g);
    expect(chars(g, 'p1')).toEqual([]);
    expect(atMain(g, 'p2')).toBe(true);
  });

  it('a 3000 attacker ties 3000 power: Monet is K.O.’d on a tie', () => {
    const g = pos({ characters: [{ card: U, rested: true }] }, { characters: [VN.c1] }, 'p2');
    attack(g, at(g, 'p2', 'characters', VN.c1), at(g, 'p1', 'characters', U));
    endBattle(g);
    expect(chars(g, 'p1')).toEqual([]);
  });

  it('Counter +1000 from the hand: 4000 power beats a 3000 attacker, so Monet survives', () => {
    const g = pos(
      { characters: [{ card: U, rested: true }], hand: [U] },
      { characters: [VN.c1] },
      'p2',
    );
    attack(g, at(g, 'p2', 'characters', VN.c1), at(g, 'p1', 'characters', U));
    act(g, { type: 'block', blocker: null });
    useCounter(g, at(g, 'p1', 'hand', U), at(g, 'p1', 'characters', U));
    act(g, { type: 'endCounter' });
    expect(chars(g, 'p1')).toEqual([U]);
    expect(hand(g, 'p1')).toEqual([]);
  });

  it('has no [Blocker]: it is not offered as a blocker', () => {
    const g = pos({ characters: [U] }, { characters: [VN.c1] }, 'p2');
    attack(g, at(g, 'p2', 'characters', VN.c1), g.leader('p1'));
    expect(g.legal().some((a) => a.type === 'block' && a.blocker !== null)).toBe(false);
  });

  it('has no [Trigger] or other effect: nothing activates from the field', () => {
    const g = pos({ characters: [U] });
    g.state = withAbilities(g.state, 'ST01-001', []);
    expect(g.legal().some((a) => a.type === 'activate')).toBe(false);
  });
});
