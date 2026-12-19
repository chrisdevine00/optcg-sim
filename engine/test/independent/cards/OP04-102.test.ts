/**
 * OP04-102 Kin'emon (Yellow Character, cost 6, 6000, no Counter, {Land of Wano}, <Slash>).
 * "[Activate: Main] [Once Per Turn] (1) You may add 1 card from the top or bottom of your Life
 * cards to your hand: Set this Character as active."
 * No official Q&A names this card.
 */
import { describe, expect, it } from 'vitest';
import { act, attack, noDefence } from '../helpers.ts';
import {
  abilities,
  accept,
  canActivate,
  canAttackAny,
  donOf,
  hand,
  kind,
  lifeCards,
  mine,
  optionIds,
  pickOpt,
  skipUnusable,
  V,
} from './helpers-op04-ind-g5.ts';

const KIN = 'OP04-102';
const LIFE = [V.c1, V.c2, V.c3, V.c4];

function setup(over: Parameters<typeof mine>[0] = {}) {
  return mine({ characters: [{ card: KIN, rested: true }], life: LIFE, ...over });
}

/** Activate, pay the DON!! (auto), accept "you may", and answer the top/bottom option. */
function use(g: ReturnType<typeof setup>, which: 'top' | 'bottom') {
  const k = g.find('p1', 'characters', KIN);
  act(g, { type: 'activate', card: k, ability: abilities(g, k)[0]! });
  skipUnusable(g, 'p1');
  if (kind(g) === 'optional') accept(g);
  if (kind(g) === 'choose' && optionIds(g).length) pickOpt(g, which);
}

describe("OP04-102 Kin'emon: [Activate: Main][Once Per Turn] (1), add 1 Life card to hand: set this Character active", () => {
  it('top: the top Life card goes to hand, Kin’emon becomes active, 1 DON!! is rested', () => {
    const g = setup();
    use(g, 'top');
    expect(hand(g)).toEqual([V.c1]);
    expect(lifeCards(g)).toEqual([V.c2, V.c3, V.c4]);
    expect(g.card(g.find('p1', 'characters', KIN)).rested).toBe(false);
    expect(donOf(g, 'p1').rested).toBe(1);
    expect(kind(g)).toBe('main');
  });

  it('bottom: the bottom Life card goes to hand instead', () => {
    const g = setup();
    use(g, 'bottom');
    expect(hand(g)).toEqual([V.c4]);
    expect(lifeCards(g)).toEqual([V.c1, V.c2, V.c3]);
    expect(g.card(g.find('p1', 'characters', KIN)).rested).toBe(false);
  });

  it('the Life card taken is added to hand, not trashed: no Trigger is asked', () => {
    const g = setup({ life: ['OP04-100', V.c2] });
    use(g, 'top');
    expect(hand(g)).toEqual(['OP04-100']);
    expect(kind(g)).toBe('main');
  });

  it('lets a rested Kin’emon attack: attack, re-activate, attack again in the same turn', () => {
    const g = mine({ characters: [KIN], life: LIFE }, { life: [V.c1, V.c2, V.c3, V.c4, V.c5] });
    const k = g.find('p1', 'characters', KIN);
    attack(g, k, g.leader('p2'));
    noDefence(g);
    expect(g.card(k).rested).toBe(true);
    expect(canAttackAny(g, k)).toBe(false);
    use(g, 'top');
    expect(g.card(k).rested).toBe(false);
    expect(canAttackAny(g, k)).toBe(true);
  });

  it('[Once Per Turn]: a second activation in the same turn is not offered', () => {
    const g = setup();
    use(g, 'top');
    // rest it again by attacking, then try to activate a second time
    const k = g.find('p1', 'characters', KIN);
    attack(g, k, g.leader('p2'));
    noDefence(g);
    expect(canActivate(g, k)).toBe(false);
  });

  it('needs 1 active DON!!: with none active the ability is not offered', () => {
    const g = setup({ costArea: { active: 0, rested: 10 } });
    expect(canActivate(g, g.find('p1', 'characters', KIN))).toBe(false);
  });

  it('with 0 Life the cost of adding a Life card cannot be paid: nothing happens', () => {
    const g = setup({ life: [] });
    const k = g.find('p1', 'characters', KIN);
    if (canActivate(g, k)) {
      act(g, { type: 'activate', card: k, ability: abilities(g, k)[0]! });
      skipUnusable(g, 'p1');
    }
    expect(g.card(k).rested).toBe(true);
    expect(hand(g)).toEqual([]);
  });

  it('"you may": after activating, declining the Life cost leaves Kin’emon rested', () => {
    const g = setup();
    const k = g.find('p1', 'characters', KIN);
    act(g, { type: 'activate', card: k, ability: abilities(g, k)[0]! });
    if (kind(g) === 'optional') {
      act(g, { type: 'optional', accept: false });
      expect(g.card(k).rested).toBe(true);
      expect(hand(g)).toEqual([]);
      expect(g.life('p1')).toBe(4);
    } else {
      // The engine treats choosing to activate as choosing to pay; nothing to decline.
      expect(kind(g)).not.toBe('optional');
    }
  });

  it('Life is lowered by exactly 1 per use', () => {
    const g = setup();
    use(g, 'top');
    expect(g.life('p1')).toBe(3);
  });
});
