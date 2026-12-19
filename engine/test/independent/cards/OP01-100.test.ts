/**
 * OP01-100 Kurozumi Higurashi (Purple Character, cost 2, 3000, Counter +1000, {Land of Wano}/{Kurozumi Clan}).
 * "[Blocker] (After your opponent declares an attack, you may rest this card to make it the new
 * target of the attack.)" No other text.
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  chars,
  finishBattle,
  isLegal,
  kind,
  mine,
  SC,
  theirs,
  theyAttack,
  trash,
} from './helpers-op01-ind-g5.ts';

const U = 'OP01-100';

describe('OP01-100 Kurozumi Higurashi', () => {
  it('has [Blocker] in its keywords', () => {
    const g = theirs({ characters: [U] });
    expect(g.card(g.find('p1', 'characters', U)).keywords).toContain('Blocker');
  });

  it('can block an attack on the Leader and the Leader takes no damage', () => {
    const g = theirs({ characters: [U] }, { characters: [SC.sunny] });
    theyAttack(g, SC.sunny);
    const b = g.find('p1', 'characters', U);
    expect(isLegal(g, { type: 'block', blocker: b })).toBe(true);
    act(g, { type: 'block', blocker: b });
    finishBattle(g);
    expect(g.life('p1')).toBe(4);
  });

  it('rests when it blocks', () => {
    const g = theirs({ characters: [U] }, { characters: [SC.sunny] });
    theyAttack(g, SC.sunny);
    act(g, { type: 'block', blocker: g.find('p1', 'characters', U) });
    expect(g.card(g.find('p1', 'characters', U)).rested).toBe(true);
  });

  it('a rested Higurashi cannot block', () => {
    const g = theirs({ characters: [{ card: U, rested: true }] }, { characters: [SC.sunny] });
    theyAttack(g, SC.sunny);
    expect(isLegal(g, { type: 'block', blocker: g.find('p1', 'characters', U) })).toBe(false);
  });

  it('blocking an attacker with more power K.O.s it (3000 is not enough against 5000)', () => {
    const g = theirs({ characters: [U] }, { characters: [SC.marco] });
    theyAttack(g, SC.marco);
    act(g, { type: 'block', blocker: g.find('p1', 'characters', U) });
    finishBattle(g);
    expect(chars(g, 'p1')).toEqual([]);
    expect(trash(g, 'p1')).toEqual([U]);
  });

  it('survives blocking an attacker with less power (a 0 power Otama attack fails)', () => {
    const g = theirs({ characters: [U] }, { characters: ['OP01-006'] });
    theyAttack(g, 'OP01-006');
    act(g, { type: 'block', blocker: g.find('p1', 'characters', U) });
    finishBattle(g);
    expect(chars(g, 'p1')).toEqual([U]);
  });

  it('a tie in power (3000 against 3000) K.O.s the blocker', () => {
    const g = theirs({ characters: [U] }, { characters: [SC.sunny] });
    theyAttack(g, SC.sunny);
    act(g, { type: 'block', blocker: g.find('p1', 'characters', U) });
    finishBattle(g);
    expect(chars(g, 'p1')).toEqual([]);
  });

  it('it has no block option on its own turn (the opponent is not attacking)', () => {
    const g = mine({ characters: [U] });
    expect(kind(g)).toBe('main');
    expect(g.legal().some((a) => a.type === 'block')).toBe(false);
  });

  it('can redirect an attack aimed at another Character of its owner', () => {
    const g = theirs(
      { characters: [U, { card: SC.gordon, rested: true }] },
      { characters: [SC.sunny] },
    );
    theyAttack(g, SC.sunny, g.find('p1', 'characters', SC.gordon));
    const b = g.find('p1', 'characters', U);
    expect(isLegal(g, { type: 'block', blocker: b })).toBe(true);
    act(g, { type: 'block', blocker: b });
    finishBattle(g);
    expect(chars(g, 'p1')).toContain(SC.gordon);
  });
});
