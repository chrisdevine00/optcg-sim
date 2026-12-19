/**
 * OP04-071 Mr.4(Babe) (Purple Character, cost 5, 6000, Counter +1000, {Baroque Works}).
 * "[On Your Opponent's Attack] DON!! -1 (You may return the specified number of DON!! cards from
 *  your field to your DON!! deck.): This Character gains [Blocker] and +1000 power during this battle."
 * Scenery: ST01-001 Luffy (opponent Leader, 5000), OP01-023 Marco (cost 3, 5000), OP01-018 Hajrudin
 * (cost 4, 6000), OP02-006 Kingdew (cost 5, 7000), all vanilla.
 */
import { describe, expect, it } from 'vitest';
import { act, attack, blockers, passBlock, passCounter } from '../helpers.ts';
import {
  accept,
  chars,
  decline,
  donOf,
  kind,
  offered,
  payDon,
  theirs,
  V,
} from './helpers-op04-ind-g4.ts';

const ME = 'OP04-071';

function def(attacker: string = V.c3, p1: object = {}, p2: object = {}) {
  const g = theirs(
    { characters: [ME], costArea: { active: 5, rested: 0 }, ...p1 },
    { characters: [attacker], ...p2 },
  );
  attack(g, g.find('p2', 'characters', attacker), g.leader('p1'));
  return g;
}

describe("OP04-071 Mr.4(Babe): [On Your Opponent's Attack] DON!! -1: [Blocker] and +1000 this battle", () => {
  it('is offered when the opponent attacks; paying DON!! -1 returns 1 DON!! to the DON!! deck', () => {
    const g = def();
    expect(offered(g, 'p1')).toBe(true);
    accept(g);
    payDon(g, 1);
    expect(donOf(g, 'p1').deck).toBe(6);
    expect(donOf(g, 'p1').active).toBe(4);
  });

  it('after paying, Mr.4 is a legal blocker, has [Blocker] and 7000 power', () => {
    const g = def();
    accept(g);
    payDon(g, 1);
    const me = g.find('p1', 'characters', ME);
    expect(kind(g)).toBe('block');
    expect(blockers(g)).toEqual([me]);
    expect(g.card(me).keywords).toContain('Blocker');
    expect(g.power(me)).toBe(7000);
  });

  it('declining ("may"): no DON!! returned, no [Blocker], power stays 6000', () => {
    const g = def();
    decline(g);
    const me = g.find('p1', 'characters', ME);
    expect(donOf(g, 'p1').deck).toBe(5);
    expect(blockers(g)).toEqual([]);
    expect(g.power(me)).toBe(6000);
    expect(g.card(me).keywords).not.toContain('Blocker');
  });

  it('blocking with +1000: a 6000 attacker cannot K.O. the 7000 Mr.4 and the Leader takes no damage', () => {
    const g = def(V.c4);
    accept(g);
    payDon(g, 1);
    act(g, { type: 'block', blocker: g.find('p1', 'characters', ME) });
    passCounter(g);
    expect(chars(g)).toEqual([ME]);
    expect(g.life('p1')).toBe(4);
    expect(g.card(g.find('p1', 'characters', ME)).rested).toBe(true);
  });

  it('the bonus is exactly +1000: a 7000 attacker K.O.s the blocking Mr.4 (7000)', () => {
    const g = def(V.c5);
    accept(g);
    payDon(g, 1);
    act(g, { type: 'block', blocker: g.find('p1', 'characters', ME) });
    passCounter(g);
    expect(chars(g)).toEqual([]);
    expect(g.life('p1')).toBe(4);
  });

  it('[Blocker] and +1000 end with the battle: back to 6000 and no [Blocker]', () => {
    const g = def(V.c4);
    accept(g);
    payDon(g, 1);
    passBlock(g);
    passCounter(g);
    expect(kind(g)).toBe('main');
    const me = g.find('p1', 'characters', ME);
    expect(g.power(me)).toBe(6000);
    expect(g.card(me).keywords).not.toContain('Blocker');
  });

  it('no [Once Per Turn]: a second attack in the same turn offers it again', () => {
    const g = def(V.c3, {}, { characters: [V.c3, V.c4] });
    accept(g);
    payDon(g, 1);
    passBlock(g);
    passCounter(g);
    attack(g, g.find('p2', 'characters', V.c4), g.leader('p1'));
    expect(offered(g, 'p1')).toBe(true);
  });

  it('with no DON!! on the field the cost cannot be paid: Mr.4 cannot block', () => {
    const g = def(V.c3, { costArea: { active: 0, rested: 0 } });
    if (offered(g, 'p1')) decline(g);
    expect(blockers(g)).toEqual([]);
  });

  it('a rested Mr.4 cannot be declared as a blocker even after the effect', () => {
    const g = def(V.c3, { characters: [{ card: ME, rested: true }] });
    if (offered(g, 'p1')) {
      accept(g);
      payDon(g, 1);
    }
    expect(blockers(g)).toEqual([]);
  });
});
