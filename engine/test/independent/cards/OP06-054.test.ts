/**
 * OP06-054 Borsalino (Character, Blue, cost 2, 4000, no Counter, type Navy).
 *
 * Card text: "If you have 5 or less cards in your hand, this Character gains [Blocker]. (After your
 * opponent declares an attack, you may rest this card to make it the new target of the attack.)"
 *
 * Rules: a continuous condition read on the current hand size; [Blocker] (CR 10-1-4) rests the
 * Character and makes it the new target; a rested Character cannot block.
 */
import { describe, expect, it } from 'vitest';
import { act, attack, blockers, passBlock, passCounter } from '../helpers.ts';
import { kind } from './kit.ts';
import { charsOf, SC, side, theirTurn, trashOf } from './helpers-op06-ind-g2.ts';
import type { PlayerSpec } from '@optcg/engine';

const BORSA = 'OP06-054';
const H = (n: number) => Array.from({ length: n }, () => SC.sunny);

function game(hand: string[], p1: Partial<PlayerSpec> = {}, attacker: string = SC.c4) {
  const g = theirTurn(
    side(SC.luffy, SC.sunny, { hand, characters: [BORSA], ...p1 }),
    side(SC.croc, SC.c1, { characters: [attacker] }),
  );
  attack(g, g.find('p2', 'characters', attacker), g.leader('p1'));
  return g;
}

describe('OP06-054 Borsalino: with 5 or less cards in hand, gains [Blocker]', () => {
  it('happy path: with 5 cards in hand he can block', () => {
    const g = game(H(5));
    expect(kind(g)).toBe('block');
    expect(blockers(g)).toEqual([g.find('p1', 'characters', BORSA)]);
  });

  it('with 0 cards in hand he can block', () => {
    const g = game([]);
    expect(blockers(g)).toEqual([g.find('p1', 'characters', BORSA)]);
  });

  it('with 6 cards in hand he cannot block', () => {
    const g = game(H(6));
    expect(blockers(g)).toEqual([]);
    passBlock(g);
  });

  it('blocking makes him the target: the Leader takes no damage, and he is rested', () => {
    const g = game(H(3));
    const b = g.find('p1', 'characters', BORSA);
    act(g, { type: 'block', blocker: b });
    expect(g.card(b).rested).toBe(true);
    act(g, { type: 'endCounter' });
    expect(g.life('p1')).toBe(4);
  });

  it('a 6000 attacker K.O.s the 4000 Borsalino that blocked', () => {
    const g = game(H(3));
    act(g, { type: 'block', blocker: g.find('p1', 'characters', BORSA) });
    act(g, { type: 'endCounter' });
    expect(trashOf(g)).toEqual([BORSA]);
    expect(charsOf(g)).toEqual([]);
  });

  it('a rested Borsalino cannot block even with a small hand', () => {
    const g = game(H(2), { characters: [{ card: BORSA, rested: true }] });
    expect(blockers(g)).toEqual([]);
    passBlock(g);
  });

  it('the condition is live: after a Counter card leaves a hand of 6, Borsalino can block the next attack', () => {
    const g = theirTurn(
      side(SC.luffy, SC.sunny, { hand: [SC.c1, ...H(5)], characters: [BORSA] }),
      side(SC.croc, SC.c1, { characters: [SC.c2, SC.c4] }),
    );
    attack(g, g.find('p2', 'characters', SC.c2), g.leader('p1'));
    expect(blockers(g)).toEqual([]);
    passBlock(g);
    act(g, { type: 'counter', card: g.find('p1', 'hand', SC.c1), target: g.leader('p1') });
    act(g, { type: 'endCounter' });
    expect(g.zone('p1', 'hand')).toHaveLength(5);
    attack(g, g.find('p2', 'characters', SC.c4), g.leader('p1'));
    expect(blockers(g)).toEqual([g.find('p1', 'characters', BORSA)]);
  });

  it('declining to block leaves Borsalino active and the Leader is hit', () => {
    const g = game(H(3));
    passBlock(g);
    passCounter(g);
    expect(g.card(g.find('p1', 'characters', BORSA)).rested).toBe(false);
    expect(g.life('p1')).toBe(3);
  });

  it('without the printed keyword his Blocker comes only from the condition: nobody else gains it', () => {
    const g = game(H(3), { characters: [BORSA, SC.c3] });
    expect(blockers(g)).toEqual([g.find('p1', 'characters', BORSA)]);
  });
});
