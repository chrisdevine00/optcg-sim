/**
 * OP04-072 Mr.5(Gem) (Purple Character, cost 7, 8000, no Counter, {Baroque Works}).
 * "[On Your Opponent's Attack] [Once Per Turn] DON!! -2 (You may return the specified number of DON!!
 *  cards from your field to your DON!! deck.) You may rest this Character: K.O. up to 1 of your
 *  opponent's Characters with a cost of 4 or less."
 * Scenery: ST01-001 Luffy; OP01-012 Sai (cost 2), OP01-023 Marco (cost 3), OP01-018 Hajrudin (cost 4),
 * OP02-006 Kingdew (cost 5), vanilla.
 */
import { describe, expect, it } from 'vitest';
import { act, attack, passBlock, passCounter } from '../helpers.ts';
import {
  accept,
  chars,
  choiceCards,
  choose,
  chooseNone,
  decline,
  donOf,
  drive,
  kind,
  offered,
  payDon,
  theirs,
  trash,
  V,
} from './helpers-op04-ind-g4.ts';

const ME = 'OP04-072';

function def(attacker: string, others: string[] = [], p1: object = {}) {
  const g = theirs(
    { characters: [ME], costArea: { active: 5, rested: 0 }, ...p1 },
    { characters: [attacker, ...others] },
  );
  attack(g, g.find('p2', 'characters', attacker), g.leader('p1'));
  return g;
}

describe("OP04-072 Mr.5(Gem): [On Your Opponent's Attack] [Once Per Turn] DON!! -2, rest this: K.O. cost 4 or less", () => {
  it('pays DON!! -2, rests Mr.5 and K.O.s a cost 4 Character', () => {
    const g = def(V.c3, [V.c4]);
    expect(offered(g, 'p1')).toBe(true);
    accept(g);
    payDon(g, 2);
    if (kind(g) === 'optional') accept(g);
    choose(g, [g.find('p2', 'characters', V.c4)]);
    expect(chars(g, 'p2')).toEqual([V.c3]);
    expect(trash(g, 'p2')).toEqual([V.c4]);
    expect(donOf(g, 'p1').deck).toBe(7);
    expect(g.card(g.find('p1', 'characters', ME)).rested).toBe(true);
  });

  it('only cost 4 or less is offered: a cost 5 Character is not a target (cost 4 boundary)', () => {
    const g = def(V.c3, [V.c4, V.c5, V.c2]);
    accept(g);
    payDon(g, 2);
    if (kind(g) === 'optional') accept(g);
    expect(choiceCards(g)).toEqual([V.c2, V.c3, V.c4].sort());
  });

  it('the attacking Character may itself be the target: K.O. ends the attack with no damage', () => {
    const g = def(V.c4);
    accept(g);
    payDon(g, 2);
    if (kind(g) === 'optional') accept(g);
    choose(g, [g.find('p2', 'characters', V.c4)]);
    if (kind(g) === 'block') passBlock(g);
    if (kind(g) === 'counter') passCounter(g);
    expect(chars(g, 'p2')).toEqual([]);
    expect(g.life('p1')).toBe(4);
  });

  it('"up to 1": only one Character is K.O.\'d', () => {
    const g = def(V.c3, [V.c4, V.c2]);
    accept(g);
    payDon(g, 2);
    if (kind(g) === 'optional') accept(g);
    act(g, { type: 'pick', choice: g.find('p2', 'characters', V.c4) });
    expect(choiceCards(g)).toEqual([]);
    expect(chars(g, 'p2')).toHaveLength(2);
    expect(chars(g, 'p2')).toContain(V.c2);
  });

  it('"up to 1": may choose no target', () => {
    const g = def(V.c3, [V.c4]);
    accept(g);
    payDon(g, 2);
    if (kind(g) === 'optional') accept(g);
    chooseNone(g);
    expect(chars(g, 'p2')).toHaveLength(2);
  });

  it('declining ("may"): nothing is K.O.\'d and no DON!! is returned', () => {
    const g = def(V.c3, [V.c4]);
    decline(g);
    expect(chars(g, 'p2')).toHaveLength(2);
    expect(donOf(g, 'p1').deck).toBe(5);
    expect(g.card(g.find('p1', 'characters', ME)).rested).toBe(false);
  });

  it("[Once Per Turn]: after one use, the opponent's second attack does not offer it", () => {
    const g = def(V.c3, [V.c2, V.c1]);
    accept(g);
    payDon(g, 2);
    if (kind(g) === 'optional') accept(g);
    chooseNone(g);
    passBlock(g);
    passCounter(g);
    expect(kind(g)).toBe('main');
    attack(g, g.find('p2', 'characters', V.c2), g.leader('p1'));
    expect(offered(g, 'p1')).toBe(false);
  });

  it('with only 1 DON!! on the field, DON!! -2 cannot be paid: nothing happens', () => {
    const g = def(V.c3, [V.c4], { costArea: { active: 1, rested: 0 } });
    if (offered(g, 'p1')) {
      drive(g, 'p1');
    }
    expect(chars(g, 'p2')).toHaveLength(2);
    expect(donOf(g, 'p1').deck).toBe(9);
  });

  it('a Mr.5 that is already rested cannot pay "rest this Character"', () => {
    const g = def(V.c3, [V.c4], { characters: [{ card: ME, rested: true }] });
    if (offered(g, 'p1')) drive(g, 'p1');
    expect(chars(g, 'p2')).toHaveLength(2);
  });
});
