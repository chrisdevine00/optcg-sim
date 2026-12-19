/**
 * OP03-118 Ikoku Sovereignty (Yellow Event, cost 2, {The Four Emperors}/{Big Mom Pirates}).
 * "[Counter] Up to 1 of your Leader or Character cards gains +5000 power during this battle."
 * "[Trigger] You may trash 2 cards from your hand: Add up to 1 card from the top of your deck to the
 *  top of your Life cards."
 * Official Q&A (OP03-118): with 1 Life card taken by the first of two damage, the [Trigger] resolves
 * before the second damage, the added Life card is then taken by the second damage.
 * Scenery: OP13-118 Luffy has [Double Attack] (cost 6, 7000).
 */
import { describe, expect, it } from 'vitest';
import {
  attack,
  canCounterWith,
  chars,
  count,
  deck,
  donOf,
  drive,
  eventCounterTargets,
  fireTrigger,
  hand,
  kind,
  lifeCards,
  noDefence,
  passBlock,
  passCounter,
  skipTrigger,
  theirs,
  trash,
  triggerHit,
  useCounter,
  V,
  chooseIfAsked,
  canTrigger,
} from './helpers-op03-ind-g5.ts';
import { result } from '../helpers.ts';

const IK = 'OP03-118';
const DA = 'OP13-118';

/** p2's 6000 Character attacks; p1 holds Ikoku Sovereignty. Stops in p1's Block Step. */
function counterPos(p1: object = {}) {
  const g = theirs({ hand: [IK, V.c2], ...p1 }, { characters: [V.c4] });
  attack(g, g.find('p2', 'characters', V.c4), g.leader('p1'));
  passBlock(g);
  return g;
}

describe('OP03-118 Ikoku Sovereignty: [Counter] +5000; [Trigger] trash 2: deck top to Life', () => {
  it('[Counter] on the Leader: 5000 + 5000 beats the 6000 attacker, no Life is lost', () => {
    const g = counterPos();
    expect(kind(g)).toBe('counter');
    useCounter(g, g.find('p1', 'hand', IK), g.leader('p1'));
    chooseIfAsked(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(10000);
    passCounter(g);
    expect(count(g, 'p1', 'life')).toBe(4);
  });

  it('without the Counter the same 6000 attacker takes a Life card', () => {
    const g = counterPos();
    passCounter(g);
    expect(count(g, 'p1', 'life')).toBe(3);
  });

  it('[Counter] may target a Character: 5000 + 5000 survives a 6000 attacker', () => {
    const g = theirs(
      { hand: [IK], characters: [{ card: V.c3, rested: true }] },
      { characters: [V.c4] },
    );
    attack(g, g.find('p2', 'characters', V.c4), g.find('p1', 'characters', V.c3));
    passBlock(g);
    useCounter(g, g.find('p1', 'hand', IK), g.find('p1', 'characters', V.c3));
    chooseIfAsked(g, [g.find('p1', 'characters', V.c3)]);
    passCounter(g);
    expect(chars(g)).toEqual([V.c3]);
  });

  it('the targets offered are the Leader and Characters of the user', () => {
    const g = theirs(
      { hand: [IK], characters: [{ card: V.c3, rested: true }] },
      { characters: [V.c4] },
    );
    attack(g, g.find('p2', 'characters', V.c4), g.leader('p1'));
    passBlock(g);
    expect(canCounterWith(g, g.find('p1', 'hand', IK))).toBe(true);
    expect(eventCounterTargets(g, g.find('p1', 'hand', IK)).sort()).toEqual(
      [g.leader('p1'), g.find('p1', 'characters', V.c3)].sort(),
    );
  });

  it('the +5000 lasts only during this battle', () => {
    const g = counterPos();
    useCounter(g, g.find('p1', 'hand', IK), g.leader('p1'));
    chooseIfAsked(g, [g.leader('p1')]);
    passCounter(g);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('the Event costs 2 DON!! and goes to the trash', () => {
    const g = counterPos();
    useCounter(g, g.find('p1', 'hand', IK), g.leader('p1'));
    chooseIfAsked(g, [g.leader('p1')]);
    passCounter(g);
    expect(trash(g)).toEqual([IK]);
    expect(donOf(g, 'p1').rested).toBe(2);
  });

  it('[Trigger] trashing 2 hand cards adds the deck top to the top of Life', () => {
    const g = triggerHit({
      life: [IK, V.komachiyo, V.c2],
      hand: [V.c3, V.c4, V.c5],
      deck: [V.sunny, ...Array(14).fill(V.gordon)],
    });
    fireTrigger(g);
    drive(g, 'p1');
    expect(lifeCards(g)[0]).toBe(V.sunny);
    expect(count(g, 'p1', 'life')).toBe(3);
    // Two hand cards are the cost; the Event itself is trashed after it resolves.
    expect(trash(g)).toHaveLength(3);
    expect(trash(g)).toContain(IK);
    expect(hand(g)).toHaveLength(1);
    expect(deck(g)).toHaveLength(14);
  });

  it('[Trigger] with only 1 card in hand: the cost of 2 cannot be paid, no Life is added', () => {
    const g = triggerHit({ life: [IK, V.komachiyo, V.c2], hand: [V.c3] });
    if (canTrigger(g)) {
      fireTrigger(g);
      drive(g, 'p1');
    } else skipTrigger(g);
    expect(count(g, 'p1', 'life')).toBe(2);
  });

  it('[Trigger] declined: the Event goes to the hand', () => {
    const g = triggerHit({ life: [IK, V.komachiyo, V.c2], hand: [V.c3, V.c4] });
    skipTrigger(g);
    expect(hand(g)).toContain(IK);
    expect(count(g, 'p1', 'life')).toBe(2);
  });

  it('Q&A: 1 Life card, [Double Attack]: the [Trigger] adds a Life card before the second damage, which takes it', () => {
    const g = theirs({ life: [IK], hand: [V.c3, V.c4] }, { characters: [DA] });
    attack(g, g.find('p2', 'characters', DA), g.leader('p1'));
    passBlock(g);
    if (kind(g) === 'counter') passCounter(g);
    expect(canTrigger(g)).toBe(true);
    fireTrigger(g);
    drive(g, 'p1');
    // The second damage takes the Life card the [Trigger] added.
    while (kind(g) === 'trigger') skipTrigger(g);
    expect(count(g, 'p1', 'life')).toBe(0);
    expect(result(g)).toBeNull();
    void noDefence;
  });
});
