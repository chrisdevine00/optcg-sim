/**
 * P-154 Monkey.D.Luffy (Red Character, cost 6, 8000, no Counter, {Straw Hat Crew}).
 * "[On Play] You may rest 3 of your DON!! cards: If your Leader is [Portgas.D.Ace], play up to 1
 *  [Portgas.D.Ace] with 8000 power or less from your hand."
 *
 * Scenery: OP03-001 Portgas.D.Ace Leader (Red, 5000); Aces: P-119 (Red c4 6000, vanilla), ST22-010
 * (Blue c5 6000, vanilla), P-153 (c6 8000; its [On Play] needs opposing Characters), OP07-119 (Yellow
 * c10 10000; its [On Play] does not fire when it is not played).
 */
import { describe, expect, it } from 'vitest';
import {
  accept,
  atMain,
  canFinish,
  chars,
  choose,
  chooseNone,
  decline,
  hand,
  kind,
  LD,
  offered,
  playFromHand,
  pos,
  restedDon,
  VN,
  activeDon,
} from './helpers-st37-38.ts';

const L = 'P-154';
const ACE_LEADER = 'OP03-001';
const ACE6 = 'P-119';
const ACE6b = 'ST22-010';
const ACE8 = 'P-153';
const ACE10 = 'OP07-119';

describe('P-154 Luffy', () => {
  it('Ace Leader: pays 3 DON!!, offers [Portgas.D.Ace] cards with 8000 power or less (8000 yes, 10000 no, other names no)', () => {
    const g = pos({ leader: ACE_LEADER, hand: [L, ACE6, ACE8, ACE10, VN.c3, ACE6b] }, {});
    playFromHand(g, L);
    expect(kind(g)).toBe('optional');
    accept(g);
    expect(kind(g)).toBe('choose');
    expect(g.decider).toBe('p1');
    expect(offered(g)).toEqual([ACE6, ACE6b, ACE8].sort());
    // Luffy's own cost 6 + 3 for the effect.
    expect(restedDon(g, 'p1')).toBe(9);
  });

  it('plays the chosen Ace', () => {
    const g = pos({ leader: ACE_LEADER, hand: [L, ACE6, ACE10] }, {});
    playFromHand(g, L);
    accept(g);
    choose(g, [g.find('p1', 'hand', ACE6)]);
    expect(chars(g).sort()).toEqual([ACE6, L].sort());
    expect(hand(g)).toEqual([ACE10]);
  });

  it('"you may": declining pays nothing and plays nothing', () => {
    const g = pos({ leader: ACE_LEADER, hand: [L, ACE6] }, {});
    playFromHand(g, L);
    decline(g);
    expect(restedDon(g, 'p1')).toBe(6);
    expect(chars(g)).toEqual([L]);
    expect(atMain(g)).toBe(true);
  });

  it('"up to 1": the DON!! are rested but nothing needs to be played', () => {
    const g = pos({ leader: ACE_LEADER, hand: [L, ACE6] }, {});
    playFromHand(g, L);
    accept(g);
    chooseNone(g);
    expect(chars(g)).toEqual([L]);
    expect(restedDon(g, 'p1')).toBe(9);
  });

  it('a Leader that is not [Portgas.D.Ace]: the cost is paid, nothing is played', () => {
    const g = pos({ leader: LD.luffy, hand: [L, ACE6] }, {});
    playFromHand(g, L);
    if (kind(g) === 'optional') accept(g);
    if (kind(g) === 'choose' && canFinish(g)) chooseNone(g);
    expect(chars(g)).toEqual([L]);
    expect(hand(g)).toEqual([ACE6]);
  });

  it("fewer than 3 active DON!! left after Luffy's own cost: the effect cannot be used", () => {
    const g = pos({ leader: ACE_LEADER, hand: [L, ACE6], costArea: { active: 8, rested: 0 } }, {});
    playFromHand(g, L);
    expect(activeDon(g, 'p1')).toBe(2);
    if (kind(g) === 'optional') {
      expect(g.legal().some((a) => a.type === 'optional' && a.accept)).toBe(false);
      decline(g);
    }
    expect(chars(g)).toEqual([L]);
  });

  it('exactly 3 active DON!! left is enough', () => {
    const g = pos({ leader: ACE_LEADER, hand: [L, ACE6], costArea: { active: 9, rested: 0 } }, {});
    playFromHand(g, L);
    expect(activeDon(g, 'p1')).toBe(3);
    expect(kind(g)).toBe('optional');
    accept(g);
    choose(g, [g.find('p1', 'hand', ACE6)]);
    expect(chars(g)).toHaveLength(2);
    expect(activeDon(g, 'p1')).toBe(0);
  });
});
