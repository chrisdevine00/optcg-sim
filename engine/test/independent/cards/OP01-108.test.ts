/**
 * OP01-108 Hitokiri Kamazo (Purple Character, cost 4, 5000, Counter +1000, {Kid Pirates}/{Supernovas}/{SMILE}).
 * "[On K.O.] DON!! -1 (You may return the specified number of DON!! cards from your field to your
 * DON!! deck): K.O. up to 1 of your opponent's Characters with a cost of 5 or less."
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  chars,
  choose,
  chooseNone,
  donOf,
  fieldDon,
  finishBattle,
  hand,
  kind,
  offered,
  offeredCards,
  payCost,
  SC,
  skipCost,
  theirs,
  theyAttack,
  trash,
} from './helpers-op01-ind-g5.ts';
import { lightning } from './op18/kit-c.ts';

const U = 'OP01-108';

/**
 * p2's 8000 Thatch (cost 6) attacks p1's rested Kamazo, K.O.ing it in battle. p2 also has Marco
 * (cost 3), Hajrudin (cost 4) and Kingdew (cost 5) on the field. Stops at the [On K.O.] decision.
 */
function koInBattle(p1: Parameters<typeof theirs>[0] = {}) {
  const g = theirs(
    { characters: [{ card: U, rested: true }], costArea: { active: 3, rested: 0 }, ...p1 },
    { characters: [SC.thatch, SC.marco, SC.hajrudin, SC.kingdew] },
  );
  theyAttack(g, SC.thatch, g.find('p1', 'characters', U));
  act(g, { type: 'block', blocker: null });
  if (kind(g) === 'counter') act(g, { type: 'endCounter' });
  return g;
}

describe('OP01-108 Hitokiri Kamazo', () => {
  it('K.O.’d in battle: pays DON!! -1 and K.O.s an opposing Character with cost 5 or less', () => {
    const g = koInBattle();
    expect(chars(g, 'p1')).toEqual([]);
    const before = fieldDon(g);
    payCost(g, 1, 'costActive');
    expect(fieldDon(g)).toBe(before - 1);
    choose(g, [g.find('p2', 'characters', SC.kingdew)]);
    expect(trash(g, 'p2')).toEqual([SC.kingdew]);
    expect(chars(g, 'p2')).toHaveLength(3);
  });

  it('offers cost 5 or less (3, 4 and 5) but not the cost 6 Character', () => {
    const g = koInBattle();
    payCost(g, 1, 'costActive');
    expect(offeredCards(g)).toEqual([SC.hajrudin, SC.kingdew, SC.marco].sort());
  });

  it('returns 1 DON!! to the DON!! deck', () => {
    const g = koInBattle();
    const deck = donOf(g, 'p1').deck;
    payCost(g, 1, 'costActive');
    expect(donOf(g, 'p1').deck).toBe(deck + 1);
  });

  it('declining the DON!! -1 cost: nothing is K.O.’d and no DON!! returned', () => {
    const g = koInBattle();
    const before = fieldDon(g);
    expect(offered(g, 'p1')).toBe(true);
    skipCost(g);
    expect(chars(g, 'p2')).toHaveLength(4);
    expect(fieldDon(g)).toBe(before);
  });

  it('"up to 1": may pay and choose no target', () => {
    const g = koInBattle();
    payCost(g, 1, 'costActive');
    chooseNone(g);
    expect(chars(g, 'p2')).toHaveLength(4);
  });

  it('only 1 Character is K.O.’d', () => {
    const g = koInBattle();
    payCost(g, 1, 'costActive');
    choose(g, [g.find('p2', 'characters', SC.marco)]);
    expect(trash(g, 'p2')).toHaveLength(1);
    expect(kind(g)).toBe('main');
  });

  it('with no DON!! on the field the cost cannot be paid: no K.O.', () => {
    const g = koInBattle({ costArea: { active: 0, rested: 0 } });
    if (offered(g, 'p1')) skipCost(g);
    expect(chars(g, 'p2')).toHaveLength(4);
  });

  it('also fires when Kamazo is K.O.’d by an opponent’s effect', () => {
    const g = theirs(
      { characters: [U], costArea: { active: 3, rested: 0 } },
      {
        leader: 'ST04-001',
        hand: ['OP09-077'],
        costArea: { active: 10, rested: 0 },
        characters: [SC.thatch, SC.marco],
      },
    );
    lightning(g, g.find('p1', 'characters', U));
    expect(chars(g, 'p1')).toEqual([]);
    expect(g.decider).toBe('p1');
    payCost(g, 1, 'costActive');
    expect(offeredCards(g)).toEqual([SC.marco]);
    choose(g, [g.find('p2', 'characters', SC.marco)]);
    expect(chars(g, 'p2')).toEqual([SC.thatch]);
  });

  it('does not fire when Kamazo survives a battle', () => {
    const g = theirs(
      { characters: [{ card: U, rested: true }], costArea: { active: 3, rested: 0 } },
      { characters: [SC.sunny, SC.marco] },
    );
    theyAttack(g, SC.sunny, g.find('p1', 'characters', U));
    finishBattle(g);
    expect(chars(g, 'p1')).toEqual([U]);
    expect(offered(g, 'p1')).toBe(false);
    expect(chars(g, 'p2')).toHaveLength(2);
    expect(hand(g, 'p1')).toEqual([]);
  });
});
