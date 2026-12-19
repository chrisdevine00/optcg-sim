/** OP07-055 Snake Dance. */
import { describe, expect, it } from 'vitest';
import { dec, don, expectDecision, game, hand, none, pick, PLAIN_BLUE, trash } from './helpers.ts';
import { counterStep, useCounter } from './helpers-luffyace.ts';
import { damageWith } from './triggers.ts';
import { canPick, ids, pickable, V } from './helpers-op07g3.ts';

const ID = 'OP07-055';
const counter = (characters: string[] = [V.c2]) =>
  counterStep({ leader: PLAIN_BLUE, hand: [ID], characters, costArea: { active: 2, rested: 0 } });

describe('OP07-055 Snake Dance', () => {
  it('[Counter]: +4000 to a Leader or Character for the battle, then returns up to 1 of your Characters to the hand', () => {
    const g = counter();
    useCounter(g, ID);
    expectDecision(g, 'choose', 'p1');
    pick(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(9000);
    pick(g, [g.find('p1', 'characters', V.c2)]);
    expect(ids(g, 'p1', 'characters')).toEqual([]);
    expect(hand(g, 'p1')).toEqual([V.c2]);
    expect(trash(g, 'p1')).toEqual([ID]);
  });

  it('the Character that gets the +4000 may be the one returned ("then" does not depend on the first pick)', () => {
    const g = counter();
    useCounter(g, ID);
    pick(g, [g.find('p1', 'characters', V.c2)]);
    pick(g, [g.find('p1', 'characters', V.c2)]);
    expect(hand(g, 'p1')).toEqual([V.c2]);
  });

  it('"up to 1": the return may be declined; only your own Characters are candidates', () => {
    const g = counter();
    useCounter(g, ID);
    pick(g, [g.leader('p1')]);
    expect(pickable(g)).toEqual([g.find('p1', 'characters', V.c2)]);
    none(g);
    expect(ids(g, 'p1', 'characters')).toEqual([V.c2]);
    expect(g.power(g.leader('p1'))).toBe(9000);
  });

  const trig = (p1: string[] = [V.c2], p2: string[] = []) => {
    const g = damageWith(ID, { leader: PLAIN_BLUE, characters: p1, costArea: { active: 0, rested: 0 } });
    void p2;
    return g;
  };

  it("[Trigger]: you may return 1 of your Characters: returns up to 1 of the opponent's Characters with a cost of 5 or less", () => {
    const g = game(
      { leader: PLAIN_BLUE, life: [ID, V.c1], characters: [V.c2] },
      { leader: PLAIN_BLUE, characters: [V.c7, V.c5, V.c6] },
      { turn: 4, activePlayer: 'p2' },
    );
    g.act({ type: 'attack', attacker: g.find('p2', 'characters', V.c7), target: g.leader('p1') });
    g.act({ type: 'block', blocker: null });
    g.act({ type: 'endCounter' });
    g.act({ type: 'trigger', activate: true });
    if (dec(g)?.kind === 'optional') g.act({ type: 'optional', accept: true });
    // The only Character of yours is the one returned (taken without a pick).
    expect(ids(g, 'p1', 'characters')).toEqual([]);
    expect(canPick(g, g.find('p2', 'characters', V.c6))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c5)]);
    expect(ids(g, 'p2', 'characters').sort()).toEqual([V.c6, V.c7].sort());
    expect(hand(g, 'p2')).toEqual([V.c5]);
    expect(don(g, 'p1').active).toBe(0);
  });

  it('[Trigger] with no Character of yours the cost cannot be paid: nothing returns', () => {
    const g = trig([]);
    expect(g.isLegal({ type: 'trigger', activate: true, player: 'p1' })).toBe(false);
    g.act({ type: 'trigger', activate: false });
    expect(hand(g, 'p1')).toContain(ID);
  });
});
