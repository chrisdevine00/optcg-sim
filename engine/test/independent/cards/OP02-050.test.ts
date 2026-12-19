/**
 * OP02-050 Inazuma (Blue Character, cost 4, 5000, Counter 1000, types Revolutionary Army / Impel Down).
 *
 * Card text: "If you have 1 or less cards in your hand, this Character gains +2000 power.
 * [Blocker] (After your opponent declares an attack, you may rest this card to make it the new target
 * of the attack.)"
 *
 * Rules: a continuous effect, so it applies on either player's turn and updates as the hand changes.
 * The count is the controller's own hand.
 */
import { describe, expect, it } from 'vitest';
import { act, attack, blockers, play } from '../helpers.ts';
import { BLUE, count, myTurn, RED, side, sortedIds, theirTurn, VAN } from './kit.ts';
import { SC } from './helpers-op02-ind-g3.ts';

const U = SC.blocker4;

function mine(hand: string[], oppHand: string[] = []) {
  return myTurn(
    side(SC.crocLeader, BLUE, {
      hand,
      characters: [U],
      costArea: { active: 1, rested: 0 },
    }),
    side(SC.luffy, RED, { hand: oppHand }),
  );
}

describe('OP02-050 Inazuma: +2000 power with 1 or less cards in hand', () => {
  it('1 card in hand: 7000', () => {
    const g = mine([VAN.sai]);
    expect(g.power(g.find('p1', 'characters', U))).toBe(7000);
  });

  it('0 cards in hand: 7000', () => {
    const g = mine([]);
    expect(g.power(g.find('p1', 'characters', U))).toBe(7000);
  });

  it('2 cards in hand: 5000 (the boundary)', () => {
    const g = mine([VAN.sai, VAN.marco]);
    expect(g.power(g.find('p1', 'characters', U))).toBe(5000);
  });

  it('counts your own hand only: opponent with a full hand does not matter', () => {
    const g = mine([VAN.sai], [VAN.marco, VAN.thatch, VAN.hajrudin, VAN.kingdew]);
    expect(g.power(g.find('p1', 'characters', U))).toBe(7000);
  });

  it('updates as the hand changes: playing a card from 2 cards in hand raises it to 7000', () => {
    const g = mine([SC.mohji, VAN.sai]);
    const u = g.find('p1', 'characters', U);
    expect(g.power(u)).toBe(5000);
    play(g, g.find('p1', 'hand', SC.mohji));
    expect(count(g, 'p1', 'hand')).toBe(1);
    expect(g.power(u)).toBe(7000);
  });
});

describe('OP02-050 Inazuma: [Blocker]', () => {
  function defend(hand: string[]) {
    return theirTurn(
      side(SC.crocLeader, BLUE, { hand, characters: [U] }),
      side(SC.luffy, RED, { characters: [VAN.hajrudin] }),
    );
  }

  it('has [Blocker] and can block an attack on the Leader', () => {
    const g = defend([]);
    const u = g.find('p1', 'characters', U);
    expect(g.card(u).keywords).toContain('Blocker');
    attack(g, g.find('p2', 'characters', VAN.hajrudin), g.leader('p1'));
    expect(blockers(g)).toEqual([u]);
  });

  it('with 1 card in hand it survives a 6000 attacker on the opponent’s turn (7000 power)', () => {
    const g = defend([VAN.sai]);
    const u = g.find('p1', 'characters', U);
    attack(g, g.find('p2', 'characters', VAN.hajrudin), g.leader('p1'));
    act(g, { type: 'block', blocker: u });
    act(g, { type: 'endCounter' });
    expect(sortedIds(g, 'p1', 'characters')).toEqual([U]);
    expect(g.card(u).rested).toBe(true);
  });

  it('with 2 cards in hand it is K.O.’d by a 6000 attacker (5000 power)', () => {
    const g = defend([VAN.sai, VAN.marco]);
    const u = g.find('p1', 'characters', U);
    attack(g, g.find('p2', 'characters', VAN.hajrudin), g.leader('p1'));
    act(g, { type: 'block', blocker: u });
    act(g, { type: 'endCounter' });
    expect(sortedIds(g, 'p1', 'characters')).toEqual([]);
    expect(sortedIds(g, 'p1', 'trash')).toEqual([U]);
  });

  it('a rested Inazuma cannot block', () => {
    const g = theirTurn(
      side(SC.crocLeader, BLUE, { characters: [{ card: U, rested: true }] }),
      side(SC.luffy, RED, { characters: [VAN.hajrudin] }),
    );
    attack(g, g.find('p2', 'characters', VAN.hajrudin), g.leader('p1'));
    expect(blockers(g)).toEqual([]);
  });
});
