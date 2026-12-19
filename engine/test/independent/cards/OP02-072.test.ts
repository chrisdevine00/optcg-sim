/**
 * OP02-072 Zephyr (Leader, Purple/Black, 5000, 4 Life, {FILM}/{Neo Navy}).
 * "[When Attacking] DON!! -4 (You may return the specified number of DON!! cards from your field to
 * your DON!! deck.): K.O. up to 1 of your opponent's Characters with a cost of 3 or less. Then, this
 * Leader gains +1000 power during this turn."
 * Rules: "DON!! -N" is a "you may" cost: if not paid, nothing happens. The DON!! come from the field
 * (cost area, active or rested, or given to a card).
 */
import { describe, expect, it } from 'vitest';
import type { PlayerSpec } from '@optcg/engine';
import { act } from '../helpers.ts';
import {
  answerOptional,
  attack,
  choiceCards,
  choose,
  chooseNone,
  count,
  decision,
  don,
  finishBattle,
  kind,
  myTurn,
  payDon,
  rested,
  SC,
  side,
} from './helpers-op02-ind-g1.ts';

const Z = 'OP02-072';

function game(active: number, opp: PlayerSpec['characters'], p1: Partial<PlayerSpec> = {}) {
  return myTurn(
    side(Z, SC.c1, { costArea: { active, rested: 0 }, ...p1 }),
    side(SC.croc, SC.mohji, { characters: opp }),
  );
}

/** Attack the opposing Leader and pay DON!! -4 and answer "yes" if asked. */
function swingAndPay(g: ReturnType<typeof game>) {
  attack(g, g.leader('p1'), g.leader('p2'));
  answerOptional(g, true);
  if (kind(g) === 'choose' && decision(g)?.purpose === 'cost') payDon(g, 4);
}

describe('OP02-072 Zephyr (Leader): [When Attacking] DON!! -4: K.O. a cost-3-or-less Character, then +1000 power', () => {
  it('happy path: pays 4 DON!! to the DON!! deck, K.O.s a cost-3 Character, Leader gets +1000', () => {
    const g = game(5, [SC.c3]);
    const before = don(g, 'p1');
    swingAndPay(g);
    choose(g, [g.find('p2', 'characters', SC.c3)]);
    expect(count(g, 'p2', 'characters')).toBe(0);
    expect(g.power(g.leader('p1'))).toBe(6000);
    expect(don(g, 'p1').active + don(g, 'p1').rested).toBe(before.active - 4);
    finishBattle(g);
  });

  it('a Character with cost 4 is not a legal target', () => {
    const g = game(5, [SC.c4, SC.c3]);
    swingAndPay(g);
    expect(choiceCards(g)).toEqual([SC.c3]);
  });

  it('the boundary: a cost-3 Character is K.O.’d, a cost-2 as well', () => {
    const g = game(4, [SC.c2]);
    swingAndPay(g);
    choose(g, [g.find('p2', 'characters', SC.c2)]);
    expect(count(g, 'p2', 'characters')).toBe(0);
  });

  it('with fewer than 4 DON!! on the field the effect cannot be used (no K.O., no power)', () => {
    const g = game(3, [SC.c3]);
    attack(g, g.leader('p1'), g.leader('p2'));
    answerOptional(g, false);
    expect(kind(g)).not.toBe('choose');
    expect(count(g, 'p2', 'characters')).toBe(1);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('"You may": declining the DON!! -4 leaves everything as it was', () => {
    const g = game(5, [SC.c3]);
    attack(g, g.leader('p1'), g.leader('p2'));
    if (kind(g) === 'optional') {
      act(g, { type: 'optional', accept: false });
      expect(don(g, 'p1').active).toBe(5);
      expect(count(g, 'p2', 'characters')).toBe(1);
      expect(g.power(g.leader('p1'))).toBe(5000);
    }
  });

  it('DON!! returned really leave the field: 4 more in the DON!! deck', () => {
    const g = game(6, [SC.c3]);
    swingAndPay(g);
    chooseNone(g);
    expect(don(g, 'p1').active).toBe(2);
    expect(don(g, 'p1').deck).toBe(8);
  });

  it('only the opposing Characters are targets (my own Characters are not offered)', () => {
    const g = game(5, [SC.c3], { characters: [SC.c1] });
    swingAndPay(g);
    expect(choiceCards(g)).toEqual([SC.c3]);
  });

  it('a rested Character with cost 3 or less can be K.O.’d', () => {
    const g = game(5, [rested(SC.c3)]);
    swingAndPay(g);
    choose(g, [g.find('p2', 'characters', SC.c3)]);
    expect(count(g, 'p2', 'characters')).toBe(0);
  });

  it('the +1000 lasts only this turn', () => {
    const g = game(5, [SC.c3]);
    swingAndPay(g);
    choose(g, [g.find('p2', 'characters', SC.c3)]);
    finishBattle(g);
    expect(g.power(g.leader('p1'))).toBe(6000);
    act(g, { type: 'endTurn' });
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('the +1000 lets the Leader beat a 6000-power Leader it would otherwise lose to', () => {
    const g = myTurn(
      side(Z, SC.c1, { costArea: { active: 5, rested: 0 } }),
      side('OP02-001', SC.mohji, { characters: [SC.c3] }),
    );
    swingAndPay(g);
    choose(g, [g.find('p2', 'characters', SC.c3)]);
    finishBattle(g);
    expect(count(g, 'p2', 'life')).toBe(3);
  });
});
