/**
 * ST09-014 Narikabura Arrow (Yellow Event, cost 1, {Land of Wano}).
 * "[Counter] If you have 2 or less Life cards, give up to 1 of your opponent's Leader or Character cards
 *  -3000 power during this turn."
 * "[Trigger] You may trash 2 cards from your hand: Add up to 1 card from the top of your deck to the top
 *  of your Life cards."
 */
import { queries } from '@optcg/engine';
import type { TestGame } from '../../fixtures/index.ts';
import { describe, expect, it } from 'vitest';
import {
  act,
  attack,
  canCounterWith,
  choose,
  chooseIfAsked,
  count,
  deck,
  drive,
  eventCounterTargets,
  hand,
  kind,
  LD,
  lifeCards,
  passBlock,
  theirs,
  trash,
  useCounter,
  V,
} from './helpers-st0109-ind-g6.ts';

const E = 'ST09-014';
const activeDon = (g: TestGame, p: 'p1' | 'p2') => queries.don(g.state, p).active;
const restedDon = (g: TestGame, p: 'p1' | 'p2') => queries.don(g.state, p).rested;
const LIFE = (n: number) => [V.c1, V.c2, V.c3, V.c4].slice(0, n);

/** p2 attacks p1's Leader with a 6000 Character; p1 is at the Counter Step holding Arrow. */
function counterStep(life: number, p2: object = {}) {
  const g = theirs(
    { leader: LD.luffy, hand: [E], life: LIFE(life), characters: [V.c2] },
    { leader: LD.luffy, characters: [V.c4], ...p2 },
  );
  attack(g, g.find('p2', 'characters', V.c4), g.leader('p1'));
  passBlock(g);
  return g;
}

describe('ST09-014 Narikabura Arrow', () => {
  it('[Counter] with 2 Life: the attacker gets -3000 and the attack no longer hurts the Leader', () => {
    const g = counterStep(2);
    const atk = g.find('p2', 'characters', V.c4);
    useCounter(g, g.find('p1', 'hand', E), g.leader('p1'));
    chooseIfAsked(g, [atk]);
    expect(g.power(atk)).toBe(3000);
    act(g, { type: 'endCounter' });
    expect(count(g, 'p1', 'life')).toBe(2);
    expect(trash(g, 'p1')).toEqual([E]);
  });

  it('with 1 or 0 Life the condition is also met', () => {
    for (const life of [1, 0]) {
      const g = counterStep(life);
      const atk = g.find('p2', 'characters', V.c4);
      useCounter(g, g.find('p1', 'hand', E), g.leader('p1'));
      chooseIfAsked(g, [atk]);
      expect(g.power(atk)).toBe(3000);
    }
  });

  it('with 3 Life nothing happens: the attacker keeps 6000 power', () => {
    const g = counterStep(3);
    const atk = g.find('p2', 'characters', V.c4);
    if (canCounterWith(g, g.find('p1', 'hand', E))) {
      useCounter(g, g.find('p1', 'hand', E), g.leader('p1'));
      if (kind(g) === 'choose') drive(g, 'p1');
    }
    expect(g.power(atk)).toBe(6000);
  });

  it('may target the opponent Leader as well as Characters, never my own cards', () => {
    const g = counterStep(2);
    const t = eventCounterTargets(g, g.find('p1', 'hand', E));
    expect(t.sort()).toEqual([g.leader('p2'), g.find('p2', 'characters', V.c4)].sort());
  });

  it('the opponent Leader can be given -3000 (5000 -> 2000)', () => {
    const g = counterStep(2);
    useCounter(g, g.find('p1', 'hand', E), g.leader('p1'));
    choose(g, [g.leader('p2')]);
    expect(g.power(g.leader('p2'))).toBe(2000);
  });

  it('a Leader attacker that is shrunk below my Leader power deals no damage', () => {
    const g = theirs({ leader: LD.luffy, hand: [E], life: LIFE(2) }, { leader: LD.luffy });
    attack(g, g.leader('p2'), g.leader('p1'));
    passBlock(g);
    useCounter(g, g.find('p1', 'hand', E), g.leader('p1'));
    chooseIfAsked(g, [g.leader('p2')]);
    act(g, { type: 'endCounter' });
    expect(count(g, 'p1', 'life')).toBe(2);
  });

  it('costs 1 DON!!', () => {
    const g = counterStep(2);
    const before = activeDon(g, 'p1');
    useCounter(g, g.find('p1', 'hand', E), g.leader('p1'));
    expect(activeDon(g, 'p1')).toBe(before - 1);
    expect(restedDon(g, 'p1')).toBe(1);
  });

  function triggered(handCards: string[], activate = true) {
    const g = theirs(
      {
        leader: LD.luffy,
        life: [E, V.c1],
        hand: handCards,
        deck: [V.sunny, ...Array(8).fill(V.gordon)],
      },
      { leader: LD.luffy, characters: [V.c4] },
    );
    attack(g, g.find('p2', 'characters', V.c4), g.leader('p1'));
    passBlock(g);
    act(g, { type: 'endCounter' });
    if (g.isLegal({ type: 'trigger', activate, player: 'p1' })) {
      act(g, { type: 'trigger', activate });
    }
    return g;
  }

  it('[Trigger]: trash 2 cards from hand, then the deck top goes on top of Life', () => {
    const g = triggered([V.c1, V.c2, V.c3]);
    drive(g, 'p1');
    expect(trash(g, 'p1').filter((c) => c !== E)).toHaveLength(2);
    expect(hand(g, 'p1')).toHaveLength(1);
    expect(lifeCards(g, 'p1')[0]).toBe(V.sunny);
    expect(count(g, 'p1', 'life')).toBe(2);
    expect(deck(g, 'p1')).toHaveLength(8);
  });

  it('[Trigger] not activated: the card goes to hand, nothing is trashed, no Life is added', () => {
    const g = triggered([V.c1, V.c2, V.c3], false);
    expect(hand(g, 'p1')).toHaveLength(4);
    expect(hand(g, 'p1')).toContain(E);
    expect(count(g, 'p1', 'life')).toBe(1);
  });

  it('[Trigger] with fewer than 2 cards in hand the Life never grows', () => {
    const g = triggered([V.c1]);
    if (kind(g) === 'choose') drive(g, 'p1');
    if (kind(g) === 'trigger') act(g, { type: 'trigger', activate: false });
    expect(count(g, 'p1', 'life')).toBe(1);
  });
});
