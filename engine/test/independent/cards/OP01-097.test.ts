/**
 * OP01-097 Queen (Purple Character, cost 6, 5000, Counter +1000, {Animal Kingdom Pirates}, Strike).
 * "[On Play] DON!! -1 (You may return the specified number of DON!! cards from your field to your
 * DON!! deck.): This Character gains [Rush] during this turn. Then, give up to 1 of your opponent's
 * Characters -2000 power during this turn."
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  attackTargets,
  chars,
  choose,
  chooseNone,
  donOf,
  endTurn,
  fieldDon,
  kind,
  mine,
  offeredCards,
  payCost,
  play,
  SC,
  skipCost,
} from './helpers-op01-ind-g5.ts';

const U = 'OP01-097';

/** p1 plays Queen with 8 active DON!! (6 pay the cost) against two opposing Characters. */
function played() {
  const g = mine(
    { hand: [U], costArea: { active: 8, rested: 0 }, characters: [SC.sunny] },
    { characters: [SC.marco, SC.sai] },
  );
  play(g, g.find('p1', 'hand', U));
  return g;
}

describe('OP01-097 Queen', () => {
  it('paying DON!! -1 returns exactly 1 DON!! from the field to the DON!! deck', () => {
    const g = played();
    const before = fieldDon(g);
    const deckBefore = donOf(g, 'p1').deck;
    payCost(g, 1);
    expect(fieldDon(g)).toBe(before - 1);
    expect(donOf(g, 'p1').deck).toBe(deckBefore + 1);
  });

  it('gains [Rush]: Queen can attack the turn she is played', () => {
    const g = played();
    payCost(g, 1);
    choose(g, [g.find('p2', 'characters', SC.marco)]);
    const q = g.find('p1', 'characters', U);
    expect(g.card(q).keywords).toContain('Rush');
    expect(attackTargets(g, q)).toContain(g.leader('p2'));
  });

  it('declining the DON!! -1 cost: no Rush, no power reduction, no DON!! returned', () => {
    const g = played();
    const deckBefore = donOf(g, 'p1').deck;
    skipCost(g);
    const q = g.find('p1', 'characters', U);
    expect(g.card(q).keywords).not.toContain('Rush');
    expect(attackTargets(g, q)).toEqual([]);
    expect(g.power(g.find('p2', 'characters', SC.marco))).toBe(5000);
    expect(donOf(g, 'p1').deck).toBe(deckBefore);
    expect(kind(g)).toBe('main');
  });

  it('gives the chosen opposing Character -2000 power (5000 becomes 3000), the other is untouched', () => {
    const g = played();
    payCost(g, 1);
    const marco = g.find('p2', 'characters', SC.marco);
    choose(g, [marco]);
    expect(g.power(marco)).toBe(3000);
    expect(g.power(g.find('p2', 'characters', SC.sai))).toBe(4000);
  });

  it('only the opponent’s Characters are offered (not own Characters, not Leaders)', () => {
    const g = played();
    payCost(g, 1);
    expect(offeredCards(g)).toEqual([SC.marco, SC.sai].sort());
  });

  it('the -2000 and the Rush last this turn only', () => {
    const g = played();
    payCost(g, 1);
    const marco = g.find('p2', 'characters', SC.marco);
    choose(g, [marco]);
    endTurn(g);
    expect(g.power(marco)).toBe(5000);
    expect(g.card(g.find('p1', 'characters', U)).keywords).not.toContain('Rush');
  });

  it('"up to 1": choosing nobody still pays the cost and still gives [Rush]', () => {
    const g = played();
    const deckBefore = donOf(g, 'p1').deck;
    payCost(g, 1);
    chooseNone(g);
    expect(donOf(g, 'p1').deck).toBe(deckBefore + 1);
    expect(g.card(g.find('p1', 'characters', U)).keywords).toContain('Rush');
    expect(g.power(g.find('p2', 'characters', SC.marco))).toBe(5000);
  });

  it('with no opposing Character the cost can be paid and [Rush] is still gained', () => {
    const g = mine({ hand: [U], costArea: { active: 8, rested: 0 } });
    play(g, g.find('p1', 'hand', U));
    payCost(g, 1);
    if (kind(g) === 'choose') chooseNone(g);
    const q = g.find('p1', 'characters', U);
    expect(g.card(q).keywords).toContain('Rush');
    expect(attackTargets(g, q)).toContain(g.leader('p2'));
  });

  it('a -2000 on a 5000 power Character makes Queen’s own 5000 attack K.O. it', () => {
    const g = mine(
      { hand: [U], costArea: { active: 8, rested: 0 } },
      { characters: [{ card: SC.marco, rested: true }] },
    );
    play(g, g.find('p1', 'hand', U));
    payCost(g, 1);
    const marco = g.find('p2', 'characters', SC.marco);
    choose(g, [marco]);
    act(g, { type: 'attack', attacker: g.find('p1', 'characters', U), target: marco });
    act(g, { type: 'block', blocker: null });
    while (kind(g) === 'counter') act(g, { type: 'endCounter' });
    expect(chars(g, 'p2')).toEqual([]);
  });
});
