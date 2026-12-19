/**
 * OP04-089 Bartolomeo (Black Character, cost 3, 3000, Counter +2000, {Dressrosa}{Barto Club}).
 * "[Blocker] (After your opponent declares an attack, you may rest this card to make it the new
 *  target of the attack.)"
 * Scenery: ST04-001 Kaido (my Leader), ST01-001 Luffy (opponent Leader, 5000), vanilla Characters.
 */
import { describe, expect, it } from 'vitest';
import { act, attack, blockers, passBlock, passCounter } from '../helpers.ts';
import {
  canCounterWith,
  chars,
  kind,
  theirs,
  trash,
  useCounter,
  V,
} from './helpers-op04-ind-g4.ts';

const ME = 'OP04-089';

function def(p1: object = {}, attacker: string | null = null) {
  const g = theirs({ characters: [ME], ...p1 }, { characters: [V.c3] });
  if (attacker === null) attack(g, g.leader('p2'), g.leader('p1'));
  else
    attack(g, g.find('p2', 'characters', V.c3), attacker === 'leader' ? g.leader('p1') : attacker);
  return g;
}

describe('OP04-089 Bartolomeo: [Blocker]', () => {
  it('has [Blocker] and is a legal blocker when the Leader is attacked', () => {
    const g = def();
    const me = g.find('p1', 'characters', ME);
    expect(g.card(me).keywords).toContain('Blocker');
    expect(kind(g)).toBe('block');
    expect(blockers(g)).toEqual([me]);
  });

  it('blocking makes Bartolomeo the target: the Leader takes no damage', () => {
    const g = def();
    act(g, { type: 'block', blocker: g.find('p1', 'characters', ME) });
    passCounter(g);
    expect(g.life('p1')).toBe(4);
  });

  it('blocking rests Bartolomeo', () => {
    const g = def();
    act(g, { type: 'block', blocker: g.find('p1', 'characters', ME) });
    expect(g.card(g.find('p1', 'characters', ME)).rested).toBe(true);
  });

  it('a 5000 attacker K.O.s the 3000 blocker', () => {
    const g = def();
    act(g, { type: 'block', blocker: g.find('p1', 'characters', ME) });
    passCounter(g);
    expect(chars(g)).toEqual([]);
    expect(trash(g)).toEqual([ME]);
  });

  it('not blocking: the Leader takes the damage and Bartolomeo stays active', () => {
    const g = def();
    passBlock(g);
    passCounter(g);
    expect(g.life('p1')).toBe(3);
    expect(g.card(g.find('p1', 'characters', ME)).rested).toBe(false);
  });

  it('a rested Bartolomeo cannot block', () => {
    const g = def({ characters: [{ card: ME, rested: true }] });
    expect(blockers(g)).toEqual([]);
  });

  it('cannot block an attack that targets himself (rested Bartolomeo attacked directly has no blocker)', () => {
    const g = theirs({ characters: [{ card: ME, rested: true }, V.c2] }, { characters: [V.c3] });
    attack(g, g.find('p2', 'characters', V.c3), g.find('p1', 'characters', ME));
    expect(blockers(g)).toEqual([g.find('p1', 'characters', V.c2)].filter(() => false));
  });

  it('can block an attack on another of my Characters', () => {
    const g = theirs({ characters: [ME, { card: V.c2, rested: true }] }, { characters: [V.c3] });
    attack(g, g.find('p2', 'characters', V.c3), g.find('p1', 'characters', V.c2));
    expect(blockers(g)).toEqual([g.find('p1', 'characters', ME)]);
  });

  it('a Character without [Blocker] next to him is not a blocker', () => {
    const g = def({ characters: [ME, V.c2] });
    expect(blockers(g)).toEqual([g.find('p1', 'characters', ME)]);
  });

  it('Counter +2000 from hand: usable on the Leader in the Counter Step', () => {
    const g = theirs({ hand: [ME] }, {});
    attack(g, g.leader('p2'), g.leader('p1'));
    passBlock(g);
    expect(canCounterWith(g, g.find('p1', 'hand', ME))).toBe(true);
    useCounter(g, g.find('p1', 'hand', ME), g.leader('p1'));
    expect(g.power(g.leader('p1'))).toBe(7000);
  });
});
