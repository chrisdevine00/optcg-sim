/**
 * ST10-015 Gum-Gum Giant Sumo Slap (Event, Red, cost 1, {Straw Hat Crew}).
 * "[Counter] Up to 1 of your Leader or Character cards gains +2000 power during this battle, and
 *  K.O. up to 1 of your opponent's Characters with 2000 power or less."
 */
import { describe, expect, it } from 'vitest';
import {
  at,
  canCounterWith,
  choose,
  chooseNone,
  choices,
  chars,
  don,
  kind,
  pos,
  PW,
  trash,
  useCounter,
  VN,
} from './helpers-st10-14-ind-g1.ts';
import { act, attack, passBlock } from '../helpers.ts';

const U = 'ST10-015';

/**
 * p2's turn: p2's `attackerCard` (a 6000 Character) attacks p1's Leader (Red Luffy, 5000). p1 holds
 * the event. Stops at p1's Counter Step.
 */
function counterStep(
  p2chars: string[],
  p1: Record<string, unknown> = {},
  attackerCard: string = VN.c4,
) {
  const g = pos({ hand: [U], ...p1 }, { characters: [attackerCard, ...p2chars] }, 'p2');
  attack(g, at(g, 'p2', 'characters', attackerCard), g.leader('p1'));
  passBlock(g);
  return g;
}

describe('ST10-015 Gum-Gum Giant Sumo Slap', () => {
  it('can be used as a [Counter] and costs 1 DON!!', () => {
    const g = counterStep([]);
    expect(kind(g)).toBe('counter');
    expect(canCounterWith(g, at(g, 'p1', 'hand', U))).toBe(true);
    useCounter(g, at(g, 'p1', 'hand', U), g.leader('p1'));
    expect(don(g, 'p1').rested).toBe(1);
  });

  it('+2000 to my Leader this battle: a 6000 attacker no longer deals damage to a 7000 Leader', () => {
    const g = counterStep([]);
    useCounter(g, at(g, 'p1', 'hand', U), g.leader('p1'));
    choose(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(7000);
    expect(kind(g)).toBe('counter'); // no opponent Character with 2000 power or less: nothing to ask
    act(g, { type: 'endCounter' });
    expect(g.life('p1')).toBe(3);
  });

  it('the +2000 is only for this battle: gone once the battle is over', () => {
    const g = counterStep([]);
    useCounter(g, at(g, 'p1', 'hand', U), g.leader('p1'));
    choose(g, [g.leader('p1')]);
    if (kind(g) === 'choose') chooseNone(g);
    act(g, { type: 'endCounter' });
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('may boost one of my Characters instead of the Leader', () => {
    const g = counterStep([], { characters: [VN.c3] });
    useCounter(g, at(g, 'p1', 'hand', U), g.leader('p1'));
    expect(choices(g).sort()).toEqual([g.leader('p1'), at(g, 'p1', 'characters', VN.c3)].sort());
    choose(g, [at(g, 'p1', 'characters', VN.c3)]);
    expect(g.power(at(g, 'p1', 'characters', VN.c3))).toBe(7000);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('K.O.s an opponent Character with 2000 power or less (the boundary), not 3000', () => {
    const g = counterStep([PW.p2000, VN.c1]);
    useCounter(g, at(g, 'p1', 'hand', U), g.leader('p1'));
    choose(g, [g.leader('p1')]);
    expect(kind(g)).toBe('choose');
    expect(choices(g)).toEqual([at(g, 'p2', 'characters', PW.p2000)]);
    choose(g, [at(g, 'p2', 'characters', PW.p2000)]);
    expect(chars(g, 'p2').sort()).toEqual([VN.c4, VN.c1].sort());
    expect(trash(g, 'p2')).toEqual([PW.p2000]);
  });

  it('"up to 1": may K.O. nothing', () => {
    const g = counterStep([PW.p2000]);
    useCounter(g, at(g, 'p1', 'hand', U), g.leader('p1'));
    choose(g, [g.leader('p1')]);
    chooseNone(g);
    expect(chars(g, 'p2')).toHaveLength(2);
  });

  it('"up to 1": may skip the power boost and still K.O.', () => {
    const g = counterStep([PW.p2000]);
    useCounter(g, at(g, 'p1', 'hand', U), g.leader('p1'));
    chooseNone(g);
    choose(g, [at(g, 'p2', 'characters', PW.p2000)]);
    expect(g.power(g.leader('p1'))).toBe(5000);
    expect(chars(g, 'p2')).toEqual([VN.c4]);
  });

  it('only opponent Characters can be K.O.d: my own 2000 power Character is not offered', () => {
    const g = counterStep([PW.p2000], { characters: [PW.p2000] });
    useCounter(g, at(g, 'p1', 'hand', U), g.leader('p1'));
    choose(g, [g.leader('p1')]);
    expect(choices(g)).toEqual([at(g, 'p2', 'characters', PW.p2000)]);
  });

  it('no DON!! to pay the cost: cannot be used', () => {
    const g = counterStep([], { costArea: { active: 0, rested: 0 } });
    expect(canCounterWith(g, at(g, 'p1', 'hand', U))).toBe(false);
  });

  it('K.O. of the attacker itself: if the attacking Character has 2000 power or less it can be K.O.d', () => {
    const g = counterStep([], {}, PW.p2000);
    useCounter(g, at(g, 'p1', 'hand', U), g.leader('p1'));
    choose(g, [g.leader('p1')]);
    choose(g, [at(g, 'p2', 'characters', PW.p2000)]);
    expect(chars(g, 'p2')).toEqual([]);
  });
});
