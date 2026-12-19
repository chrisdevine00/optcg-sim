/**
 * OP03-107 Charlotte Galette (Yellow Character, cost 2, 2000, Counter +1000, {Big Mom Pirates}).
 * "[Blocker]" (no other text).
 */
import { describe, expect, it } from 'vitest';
import {
  attack,
  blockers,
  chars,
  hasKeyword,
  hand,
  theirs,
  trash,
  V,
} from './helpers-op03-ind-g5.ts';
import { act, passCounter } from '../helpers.ts';

const GAL = 'OP03-107';

function attacked(p1: object = {}) {
  const g = theirs({ characters: [GAL], ...p1 }, { characters: [V.c3] });
  attack(g, g.find('p2', 'characters', V.c3), g.leader('p1'));
  return g;
}

describe('OP03-107 Charlotte Galette: [Blocker]', () => {
  it('has the Blocker keyword', () => {
    const g = theirs({ characters: [GAL] });
    expect(hasKeyword(g, g.find('p1', 'characters', GAL), 'Blocker')).toBe(true);
  });

  it('may block an attack on the Leader', () => {
    const g = attacked();
    expect(blockers(g)).toEqual([g.find('p1', 'characters', GAL)]);
  });

  it('the block redirects the attack: no Life is lost', () => {
    const g = attacked();
    act(g, { type: 'block', blocker: g.find('p1', 'characters', GAL) });
    passCounter(g);
    expect(g.zone('p1', 'life')).toHaveLength(4);
  });

  it('the 2000 power blocker is K.O.’d by a 5000 power attacker', () => {
    const g = attacked();
    act(g, { type: 'block', blocker: g.find('p1', 'characters', GAL) });
    passCounter(g);
    expect(chars(g)).toEqual([]);
    expect(trash(g)).toEqual([GAL]);
  });

  it('a rested Galette cannot block', () => {
    const g = attacked({ characters: [{ card: GAL, rested: true }] });
    expect(blockers(g)).toEqual([]);
  });

  it('no other effect: K.O. adds nothing to the hand', () => {
    const g = attacked();
    act(g, { type: 'block', blocker: g.find('p1', 'characters', GAL) });
    passCounter(g);
    expect(hand(g)).toEqual([]);
  });

  it('may also block an attack aimed at another of its owner’s Characters', () => {
    const g = theirs({ characters: [GAL, { card: V.c2, rested: true }] }, { characters: [V.c3] });
    attack(g, g.find('p2', 'characters', V.c3), g.find('p1', 'characters', V.c2));
    expect(blockers(g)).toEqual([g.find('p1', 'characters', GAL)]);
  });

  it('after the block, the Counter Step follows and the defender may use a Counter card from hand', () => {
    const g = attacked({ hand: [V.c2, V.c2] });
    act(g, { type: 'block', blocker: g.find('p1', 'characters', GAL) });
    expect(g.legal().some((a) => a.type === 'counter')).toBe(true);
  });
});
