/**
 * OP03-088 Fukurou (Black Character, cost 3, 3000, Counter +1000, {CP9}, [Blocker]).
 * "This Character cannot be K.O.'d by effects. [Blocker]"
 * Scenery: OP18-115 Ten Finger Pistol (Yellow Event, cost 4, "[Main] K.O. up to 1 of your opponent's
 * Characters with a cost of 5 or less"), red vanillas as attackers.
 */
import { describe, expect, it } from 'vitest';
import { act, attack, blockers, passCounter, play } from '../helpers.ts';
import { chars, drive, LD, mine, theirs, trash, V } from './helpers-op03-ind-g4.ts';

const FUK = 'OP03-088';
const TEN = 'OP18-115';
const SPAN = 'OP03-086'; // Spandam, 2000 power, [On Play] only

describe('OP03-088 Fukurou: [Blocker]; cannot be K.O.d by effects', () => {
  it('[Blocker]: it is offered as a blocker against an attack on my Leader', () => {
    const g = theirs({ characters: [FUK] }, { characters: [V.c3] });
    attack(g, g.find('p2', 'characters', V.c3), g.leader('p1'));
    expect(blockers(g)).toEqual([g.find('p1', 'characters', FUK)]);
  });

  it('a rested Fukurou cannot block', () => {
    const g = theirs({ characters: [{ card: FUK, rested: true }] }, { characters: [V.c3] });
    attack(g, g.find('p2', 'characters', V.c3), g.leader('p1'));
    expect(blockers(g)).toEqual([]);
  });

  it('a K.O. effect cannot remove it: Ten Finger Pistol targeting it leaves it on the field', () => {
    const g = theirs({ characters: [FUK] }, { hand: [TEN] }, LD.akp, LD.luffy);
    play(g, g.find('p2', 'hand', TEN));
    drive(g, 'p2', { want: [g.find('p1', 'characters', FUK)] });
    expect(chars(g)).toEqual([FUK]);
    expect(trash(g)).toEqual([]);
  });

  it('another Character of mine with the same cost is K.O.d by the same effect (control)', () => {
    const g = theirs({ characters: [V.c3] }, { hand: [TEN] }, LD.akp, LD.luffy);
    play(g, g.find('p2', 'hand', TEN));
    drive(g, 'p2', { want: [g.find('p1', 'characters', V.c3)] });
    expect(chars(g)).toEqual([]);
  });

  it('it can still be K.O.d in battle: blocking a stronger attacker', () => {
    const g = theirs({ characters: [FUK] }, { characters: [V.c5] });
    attack(g, g.find('p2', 'characters', V.c5), g.leader('p1'));
    act(g, { type: 'block', blocker: g.find('p1', 'characters', FUK) });
    passCounter(g);
    expect(chars(g)).toEqual([]);
    expect(trash(g)).toEqual([FUK]);
  });

  it('blocking a weaker attacker: Fukurou survives and the attack is stopped', () => {
    // Spandam OP03-086 (2000) is weaker than Fukurou (3000).
    const g = theirs({ characters: [FUK] }, { characters: [SPAN] });
    attack(g, g.find('p2', 'characters', SPAN), g.leader('p1'));
    act(g, { type: 'block', blocker: g.find('p1', 'characters', FUK) });
    passCounter(g);
    expect(chars(g)).toEqual([FUK]);
    expect(g.life('p1')).toBe(4);
  });

  it('after blocking it is rested', () => {
    const g = theirs({ characters: [FUK] }, { characters: [SPAN] });
    attack(g, g.find('p2', 'characters', SPAN), g.leader('p1'));
    act(g, { type: 'block', blocker: g.find('p1', 'characters', FUK) });
    passCounter(g);
    expect(g.card(g.find('p1', 'characters', FUK)).rested).toBe(true);
  });

  it('it can be played and starts active (the Blocker can be used on the opponent’s next attack)', () => {
    const g = mine({ hand: [FUK] });
    play(g, g.find('p1', 'hand', FUK));
    expect(g.card(g.find('p1', 'characters', FUK)).rested).toBe(false);
  });

  it('the protection is not an opposing-only rule: it still protects when the effect targets a cost-3 group', () => {
    const g = theirs({ characters: [FUK, V.c3] }, { hand: [TEN] }, LD.akp, LD.luffy);
    play(g, g.find('p2', 'hand', TEN));
    drive(g, 'p2', { want: [g.find('p1', 'characters', FUK)] });
    expect(chars(g)).toHaveLength(2);
  });
});
