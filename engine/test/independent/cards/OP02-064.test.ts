/**
 * OP02-064 Mr.2.Bon.Kurei(Bentham) (Character, cost 5, 5000, Counter +2000, <Strike>).
 * "[DON!! x1] [When Attacking] You may trash 1 card from your hand: Place up to 1 Character with a cost
 *  of 2 or less at the bottom of the owner's deck. Then, at the end of this battle, place this
 *  Character at the bottom of the owner's deck."
 * Official Q&A: it can place your own Character; if the target of this attack was placed at the
 * bottom of the deck by this effect, this Character is still placed at the bottom at the end of the battle.
 * Scenery: vanilla Characters OP02-060 (V.c1, cost 1), OP01-012 (V.c2, cost 2), OP01-023 (V.c3,
 * cost 3), OP02-006 (V.c5); hand fillers OP01-018 (V.c4), OP12-005 (V.c8).
 */
import { describe, expect, it } from 'vitest';
import type { TestGame } from '../../fixtures/index.ts';
import {
  attack,
  attackLeader,
  C,
  chars,
  deck,
  drive,
  hand,
  kind,
  mine,
  noDefence,
  offeredCards,
  script,
  trash,
  V,
} from './helpers-op02-ind-g5.ts';

const B = C.bentham;
const ben = (g: TestGame) => g.find('p1', 'characters', B);
const game = (don = 1, p1: object = {}, p2: object = { characters: [V.c2] }) =>
  mine({ characters: [{ card: B, don }], hand: [V.c4], ...p1 }, p2);

describe('OP02-064 Bentham: [DON!! x1] [When Attacking] trash 1: place a cost 2 or less Character at the bottom; then this too', () => {
  it("paying: the cost 2 Character goes to the bottom of its owner's deck, the hand card is trashed", () => {
    const g = game();
    attackLeader(g, ben(g));
    drive(g, 'p1', { want: [g.find('p2', 'characters', V.c2)] });
    expect(chars(g, 'p2')).toEqual([]);
    expect(deck(g, 'p2').at(-1)).toBe(V.c2);
    expect(trash(g)).toEqual([V.c4]);
    expect(hand(g)).toEqual([]);
  });

  it('then, at the end of the battle, Bentham is placed at the bottom of your deck', () => {
    const g = game();
    attackLeader(g, ben(g));
    drive(g, 'p1', { want: [g.find('p2', 'characters', V.c2)] });
    expect(chars(g)).toEqual([B]);
    noDefence(g);
    expect(chars(g)).toEqual([]);
    expect(deck(g).at(-1)).toBe(B);
  });

  it('the attack itself still resolves: the opponent loses a Life card', () => {
    const g = game();
    attackLeader(g, ben(g));
    drive(g, 'p1', { want: [g.find('p2', 'characters', V.c2)] });
    noDefence(g);
    expect(g.life('p2')).toBe(3);
  });

  it('cost 2 or less: a cost 3 Character is not offered, cost 1 and 2 are', () => {
    const g = game(1, {}, { characters: [V.c1, V.c2, V.c3] });
    attackLeader(g, ben(g));
    script(g, 'p1', ['yes']);
    drive(g, 'p1', { stopAtTarget: true });
    expect(offeredCards(g)).toEqual([V.c1, V.c2].sort());
  });

  it('Q&A: it can place one of your own Characters at the bottom of your deck', () => {
    const g = game(1, { characters: [{ card: B, don: 1 }, V.c1] }, {});
    attackLeader(g, ben(g));
    drive(g, 'p1', { want: [g.find('p1', 'characters', V.c1)] });
    expect(chars(g)).toEqual([B]);
    expect(deck(g).at(-1)).toBe(V.c1);
  });

  it('Q&A: the Character it attacks is placed at the bottom and Bentham still goes to the bottom afterwards', () => {
    const g = game(1, {}, { characters: [{ card: V.c2, rested: true }] });
    attack(g, ben(g), g.find('p2', 'characters', V.c2));
    drive(g, 'p1', { want: [g.find('p2', 'characters', V.c2)] });
    expect(chars(g, 'p2')).toEqual([]);
    expect(deck(g, 'p2').at(-1)).toBe(V.c2);
    noDefence(g);
    expect(chars(g)).toEqual([]);
    expect(deck(g).at(-1)).toBe(B);
  });

  it('"You may": declining the trash does nothing and Bentham stays on the field', () => {
    const g = game();
    attackLeader(g, ben(g));
    script(g, 'p1', ['no']);
    noDefence(g);
    expect(chars(g)).toEqual([B]);
    expect(chars(g, 'p2')).toEqual([V.c2]);
    expect(hand(g)).toEqual([V.c4]);
  });

  it('with no card in the hand the cost cannot be paid: nothing happens, Bentham stays', () => {
    const g = game(1, { hand: [] });
    attackLeader(g, ben(g));
    drive(g, 'p1');
    noDefence(g);
    expect(chars(g)).toEqual([B]);
    expect(chars(g, 'p2')).toEqual([V.c2]);
  });

  it('without a DON!! the ability does not fire: no choice, Bentham stays', () => {
    const g = game(0);
    attackLeader(g, ben(g));
    expect(kind(g)).toBe('block');
    noDefence(g);
    expect(chars(g)).toEqual([B]);
    expect(hand(g)).toEqual([V.c4]);
  });
});
