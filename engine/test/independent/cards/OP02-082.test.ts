/**
 * OP02-082 Byrnndi World (Purple Character, cost 8, 8000, no Counter, type World Pirates).
 *
 * Card text: "[Activate:Main] DON!! −8 (You may return the specified number of DON!! cards from your
 * field to your DON!! deck.): This Character gains +792000 power during this turn."
 *
 * Rules: [Activate: Main] is used in your Main Phase; the DON!! −8 cost needs 8 DON!! on the field.
 * "During this turn" ends at the end of the turn.
 */
import { withAbilities } from '../../../src/testing.ts';
import { describe, expect, it } from 'vitest';
import { act, attack, endTurn } from '../helpers.ts';
import {
  activate,
  C,
  canActivate,
  donOf,
  kind,
  mine,
  OP,
  payDon,
  sorted,
} from './helpers-op02-ind-g4.ts';

const ME = OP.byrnndi;

function start(costArea = { active: 10, rested: 0 }, p2 = {}) {
  return mine({ characters: [ME], costArea }, p2);
}

function use(g: ReturnType<typeof start>) {
  activate(g, g.find('p1', 'characters', ME));
  payDon(g, 8);
}

describe('OP02-082 Byrnndi World: [Activate:Main] DON!! −8: +792000 power this turn', () => {
  it('is 8000 power before the ability is used', () => {
    const g = start();
    expect(g.power(g.find('p1', 'characters', ME))).toBe(8000);
  });

  it('with 8 or more DON!! on the field the ability is offered', () => {
    const g = start({ active: 8, rested: 0 });
    expect(canActivate(g, g.find('p1', 'characters', ME))).toBe(true);
  });

  it('using it gives +792000: 800000 power', () => {
    const g = start();
    use(g);
    expect(g.power(g.find('p1', 'characters', ME))).toBe(800000);
  });

  it('returns exactly 8 DON!! to the DON!! deck', () => {
    const g = start();
    use(g);
    expect(donOf(g, 'p1')).toMatchObject({ deck: 8, active: 2, rested: 0 });
  });

  it('with only 7 DON!! on the field the cost cannot be paid: the ability is not offered', () => {
    const g = start({ active: 7, rested: 0 });
    expect(canActivate(g, g.find('p1', 'characters', ME))).toBe(false);
  });

  it('rested DON!! on the field count toward DON!! −8', () => {
    const g = start({ active: 3, rested: 5 });
    expect(canActivate(g, g.find('p1', 'characters', ME))).toBe(true);
    activate(g, g.find('p1', 'characters', ME));
    payDon(g, 8, 'costRested');
    expect(donOf(g, 'p1')).toMatchObject({ deck: 10, active: 0, rested: 0 });
    expect(g.power(g.find('p1', 'characters', ME))).toBe(800000);
  });

  it('after using it with 10 DON!! only 2 remain, so it cannot be used a second time', () => {
    const g = start();
    use(g);
    expect(kind(g)).toBe('main');
    expect(canActivate(g, g.find('p1', 'characters', ME))).toBe(false);
    expect(g.power(g.find('p1', 'characters', ME))).toBe(800000);
  });

  it('the boosted Character keeps 800000 power through an attack and K.O.s the rested Character it hits', () => {
    const g = start(undefined, { characters: [{ card: C.c6, rested: true }] });
    use(g);
    attack(g, g.find('p1', 'characters', ME), g.find('p2', 'characters', C.c6));
    act(g, { type: 'block', blocker: null });
    act(g, { type: 'endCounter' });
    expect(sorted(g, 'p2', 'characters')).toEqual([]);
    expect(g.card(g.find('p1', 'characters', ME)).power).toBe(800000);
  });

  it('the power gain lasts only this turn: it is 8000 again on the opponent’s turn', () => {
    const g = start();
    use(g);
    endTurn(g);
    expect(g.power(g.find('p1', 'characters', ME))).toBe(8000);
  });

  it('the ability cannot be used on the opponent’s turn ([Activate:Main] is a Main Phase ability)', () => {
    const g = start();
    endTurn(g);
    expect(g.decider).toBe('p2');
    g.state = withAbilities(g.state, 'ST01-001', []);
    expect(g.legal().some((a) => a.type === 'activate')).toBe(false);
  });
});
