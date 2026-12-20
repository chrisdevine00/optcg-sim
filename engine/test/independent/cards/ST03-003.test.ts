/**
 * ST03-003 Crocodile (Character, Blue, cost 5, 6000, {Baroque Works}/{The Seven Warlords of the Sea}).
 * "[Blocker] [DON!! x1] [On Block] Place up to 1 Character with a cost of 2 or less at the bottom
 * of the owner's deck."
 * Official Q&A (ledger Q41, Q42): placing the attacker ends the battle with nothing else happening;
 * one's own Character may be chosen.
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  at,
  attack,
  choose,
  chooseNone,
  chars,
  deck,
  hand,
  kind,
  offered,
  pos,
  SC,
  VN,
  atMain,
} from './helpers-st0109-ind-g2.ts';

const U = 'ST03-003';

/** p2 (active) attacks p1's Leader with `attacker`; p1 blocks with Crocodile (with `don` DON!! given). */
function block(don: number, p2chars: string[], p1chars: string[] = []) {
  const g = pos(
    { characters: [{ card: U, don }, ...p1chars], costArea: { active: 5, rested: 0 } },
    { characters: p2chars },
    'p2',
  );
  attack(g, at(g, 'p2', 'characters', p2chars[0]!), g.leader('p1'));
  act(g, { type: 'block', blocker: at(g, 'p1', 'characters', U) });
  return g;
}

describe('ST03-003 Crocodile', () => {
  it('[Blocker]: can block, so the Leader takes no damage', () => {
    const g = block(0, [VN.c3]);
    expect(g.life('p1')).toBe(3);
    expect(chars(g, 'p1')).toEqual([U]);
  });

  it('[On Block] with 1 DON!!: offers Characters of cost 2 or less, not cost 3', () => {
    const g = block(1, [VN.c2, VN.c3, VN.c1]);
    expect(kind(g)).toBe('choose');
    expect(offered(g)).toEqual([VN.c1, VN.c2].sort());
  });

  it('places the chosen Character at the bottom of its owner’s deck, not into the hand', () => {
    const g = block(1, [VN.c3, VN.c1]);
    choose(g, [at(g, 'p2', 'characters', VN.c1)]);
    expect(chars(g, 'p2')).toEqual([VN.c3]);
    expect(deck(g, 'p2').at(-1)).toBe(VN.c1);
    expect(hand(g, 'p2')).toEqual([]);
  });

  it('(Q42) my own Character may be chosen: it goes to the bottom of my deck', () => {
    const g = block(1, [VN.c3], [SC.navy2]);
    expect(offered(g)).toEqual([SC.navy2]);
    choose(g, [at(g, 'p1', 'characters', SC.navy2)]);
    expect(chars(g, 'p1')).toEqual([U]);
    expect(deck(g, 'p1').at(-1)).toBe(SC.navy2);
  });

  it('without a DON!! card given to Crocodile the effect does nothing', () => {
    const g = block(0, [VN.c2]);
    expect(kind(g)).not.toBe('choose');
    expect(chars(g, 'p2')).toEqual([VN.c2]);
  });

  it('(Q41) placing the attacker ends the battle: nothing else happens', () => {
    const g = block(1, [VN.c2]);
    choose(g, [at(g, 'p2', 'characters', VN.c2)]);
    expect(chars(g, 'p2')).toEqual([]);
    expect(deck(g, 'p2').at(-1)).toBe(VN.c2);
    expect(chars(g, 'p1')).toEqual([U]);
    expect(g.life('p1')).toBe(3);
    expect(atMain(g, 'p2')).toBe(true);
  });

  it('"up to 1": may choose nothing', () => {
    const g = block(1, [VN.c2, VN.c1]);
    chooseNone(g);
    expect(chars(g, 'p2')).toHaveLength(2);
  });

  it('Crocodile himself (cost 5) is not offered', () => {
    const g = block(1, [VN.c2]);
    expect(offered(g)).not.toContain(U);
  });

  it('only 1 Character is placed even if several qualify', () => {
    const g = block(1, [VN.c2, VN.c1, SC.navy2]);
    choose(g, [at(g, 'p2', 'characters', VN.c1)]);
    expect(chars(g, 'p2')).toHaveLength(2);
  });
});
