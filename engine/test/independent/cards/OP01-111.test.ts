/**
 * OP01-111 Black Maria (Purple Character, cost 4, 5000, Counter +1000, {Animal Kingdom Pirates}).
 * "[Blocker] [On Block] DON!! -1 (You may return the specified number of DON!! cards from your
 * field to your DON!! deck.): This Character gains +1000 power during this turn."
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  chars,
  donOf,
  endTurn,
  fieldDon,
  finishBattle,
  kind,
  offered,
  payCost,
  SC,
  skipCost,
  theirs,
  theyAttack,
  trash,
} from './helpers-op01-ind-g5.ts';

const U = 'OP01-111';

/** p2's 5000 Marco attacks p1's Leader; p1 blocks with Black Maria. Stops at [On Block]. */
function blocks(p1: Parameters<typeof theirs>[0] = {}, attacker: string = SC.marco) {
  const g = theirs(
    { characters: [U], costArea: { active: 3, rested: 0 }, ...p1 },
    { characters: [attacker] },
  );
  theyAttack(g, attacker);
  act(g, { type: 'block', blocker: g.find('p1', 'characters', U) });
  return g;
}

describe('OP01-111 Black Maria', () => {
  it('[Blocker]: the keyword is present and she can block an attack on the Leader', () => {
    const g = theirs({ characters: [U] }, { characters: [SC.marco] });
    expect(g.card(g.find('p1', 'characters', U)).keywords).toContain('Blocker');
    theyAttack(g, SC.marco);
    expect(
      g.legal().some((a) => a.type === 'block' && a.blocker === g.find('p1', 'characters', U)),
    ).toBe(true);
  });

  it('[On Block]: paying DON!! -1 gives +1000 (6000) and returns 1 DON!!', () => {
    const g = blocks();
    const before = fieldDon(g);
    const deck = donOf(g, 'p1').deck;
    expect(offered(g, 'p1')).toBe(true);
    payCost(g, 1, 'costActive');
    expect(g.power(g.find('p1', 'characters', U))).toBe(6000);
    expect(fieldDon(g)).toBe(before - 1);
    expect(donOf(g, 'p1').deck).toBe(deck + 1);
  });

  it('the +1000 matters: against a 5000 attacker Maria survives with it (6000)', () => {
    const g = blocks();
    payCost(g, 1, 'costActive');
    finishBattle(g);
    expect(chars(g, 'p1')).toEqual([U]);
  });

  it('declining the cost: Maria stays at 5000 and a 5000 attacker K.O.s her', () => {
    const g = blocks();
    skipCost(g);
    expect(g.power(g.find('p1', 'characters', U))).toBe(5000);
    finishBattle(g);
    expect(chars(g, 'p1')).toEqual([]);
    expect(trash(g, 'p1')).toEqual([U]);
  });

  it('a 7000 attacker still K.O.s her through the +1000 (6000)', () => {
    const g = blocks({}, SC.kingdew);
    payCost(g, 1, 'costActive');
    finishBattle(g);
    expect(chars(g, 'p1')).toEqual([]);
  });

  it('the +1000 lasts the whole turn, not just the battle', () => {
    const g = blocks({}, SC.sunny);
    payCost(g, 1, 'costActive');
    finishBattle(g);
    expect(kind(g)).toBe('main');
    expect(g.power(g.find('p1', 'characters', U))).toBe(6000);
  });

  it('the +1000 is gone on the next turn', () => {
    const g = blocks({}, SC.sunny);
    payCost(g, 1, 'costActive');
    finishBattle(g);
    endTurn(g);
    expect(g.power(g.find('p1', 'characters', U))).toBe(5000);
  });

  it('with no DON!! on the field the cost cannot be paid: no bonus', () => {
    const g = blocks({ costArea: { active: 0, rested: 0 } }, SC.sunny);
    if (offered(g, 'p1')) skipCost(g);
    expect(g.power(g.find('p1', 'characters', U))).toBe(5000);
  });

  it('[On Block] only: when she is not blocking nothing is offered', () => {
    const g = theirs(
      { characters: [U, SC.gordon], costArea: { active: 3, rested: 0 } },
      { characters: [SC.sunny] },
    );
    theyAttack(g, SC.sunny);
    act(g, { type: 'block', blocker: null });
    expect(offered(g, 'p1')).toBe(false);
    expect(g.power(g.find('p1', 'characters', U))).toBe(5000);
  });
});
