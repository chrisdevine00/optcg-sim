/**
 * P-101 Tony Tony.Chopper (Red Character, cost 4, 5000, Counter +1000, {Animal}/{Straw Hat Crew}).
 * "[Blocker] [On Play] Give up to 1 rested DON!! card to your Leader."
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  at,
  blockWith,
  chars,
  choose,
  chooseNone,
  kind,
  playFromHand,
  pos,
  restedDon,
  activeDon,
  VN,
} from './helpers-prest-ind-g1.ts';

const C = 'P-101';

describe('P-101 Tony Tony.Chopper', () => {
  it('[Blocker]: redirects a Leader attack to Chopper', () => {
    const g = pos({ characters: [C] }, { characters: [VN.c1] }, 'p2');
    act(g, { type: 'attack', attacker: at(g, 'p2', 'characters', VN.c1), target: g.leader('p1') });
    expect(
      g.legal().some((a) => a.type === 'block' && a.blocker === at(g, 'p1', 'characters', C)),
    ).toBe(true);
    blockWith(g, at(g, 'p1', 'characters', C));
    expect(g.life('p1')).toBe(3);
    expect(chars(g, 'p1')).toEqual([C]);
  });

  it('[On Play] gives 1 rested DON!! (from the cost paid) to the Leader', () => {
    const g = pos({ hand: [C] });
    playFromHand(g, C);
    choose(g, [g.leader('p1')]);
    // Paying 4 rested 4 DON!!; one of them now sits under the Leader.
    expect(g.card(g.leader('p1')).don).toBe(1);
    expect(restedDon(g, 'p1')).toBe(3);
    expect(activeDon(g, 'p1')).toBe(6);
  });

  it('the Leader power rises by 1000 on my turn per given DON!!', () => {
    const g = pos({ hand: [C] });
    expect(g.power(g.leader('p1'))).toBe(5000);
    playFromHand(g, C);
    choose(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(6000);
  });

  it('only 1 DON!! is given, never more', () => {
    const g = pos({ hand: [C], costArea: { active: 10, rested: 0 } });
    playFromHand(g, C);
    choose(g, [g.leader('p1')]);
    expect(g.card(g.leader('p1')).don).toBe(1);
    expect(g.card(at(g, 'p1', 'characters', C)).don).toBe(0);
  });

  it('"rested" DON!! only: with 4 DON!! in the cost area all paid for Chopper, the rested one moves', () => {
    const g = pos({ hand: [C], costArea: { active: 4, rested: 0 } });
    playFromHand(g, C);
    choose(g, [g.leader('p1')]);
    expect(g.card(g.leader('p1')).don).toBe(1);
    expect(restedDon(g, 'p1')).toBe(3);
    expect(activeDon(g, 'p1')).toBe(0);
  });

  it('"up to 1": the effect may be resolved by giving nothing', () => {
    const g = pos({ hand: [C] });
    playFromHand(g, C);
    expect(kind(g)).toBe('choose');
    chooseNone(g);
    expect(g.card(g.leader('p1')).don).toBe(0);
    expect(restedDon(g, 'p1')).toBe(4);
  });
});
