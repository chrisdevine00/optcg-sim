/**
 * OP08-105 Jewelry Bonney (Character, Yellow, cost 3, 4000, Counter +1000, types Bonney Pirates /
 * Egghead).
 *
 * Card text (cards/data):
 *   "[DON!! x1] [Your Turn] [Once Per Turn] When a card is removed from your opponent's Life cards,
 *    draw 2 cards and trash 1 card from your hand.
 *    [Trigger] Draw 2 cards and trash 1 card from your hand."
 *
 * Rules: [DON!! x1] needs 1 DON!! given to Bonney (CR 8-3-2-5?); [Your Turn] limits it to the
 * owner's turn (CR 8-3-2-4); [Once Per Turn] limits it to one use a turn (CR 8-3-1-3?); damage
 * removes the Life card to the hand (CR 10-2-1). QA-OP08 Q23: any removal from the opponent's Life
 * counts. The trashed card is the player's choice, after drawing.
 */
import { describe, expect, it } from 'vitest';
import { act, attack, endTurn, noDefence, passBlock, passCounter } from '../helpers.ts';
import { choiceCards, choose, kind, theirTurn } from './kit.ts';
import { hand, myTurn, RED, SC, side, trash } from './helpers-op08-ind-g1.ts';
import type { PlayerSpec } from '@optcg/engine';
import type { TestGame } from '../../fixtures/index.ts';

const BONNEY = 'OP08-105';
const YELLOW = 'ST07-002';

// Deck top first: Marco, Thatch, Kingdew. Hand: Sai.
function game(p1: Partial<PlayerSpec> = {}, bonneyDon = 1) {
  return myTurn(
    side(SC.luffy, YELLOW, {
      characters: [{ card: BONNEY, don: bonneyDon }, SC.hajrudin],
      hand: [SC.sai],
      deck: [SC.marco, SC.thatch, SC.kingdew, SC.sai, ...Array(10).fill(YELLOW)],
      costArea: { active: 2, rested: 0 },
      ...p1,
    }),
    side(SC.crocodile, 'OP02-060', { life: [SC.kingdew, RED, RED, RED] }),
  );
}

/** Leader attacks, the defender takes the damage (declining any [Trigger]). */
function hit(g: TestGame, attacker = g.leader('p1')): void {
  attack(g, attacker, g.leader('p2'));
  noDefence(g);
}

describe('OP08-105 Jewelry Bonney: [DON!! x1] [Your Turn] [Once Per Turn] when an opposing Life card is removed, draw 2 and trash 1', () => {
  it('QA-OP08 Q23: damage removing an opposing Life card makes me draw 2, then trash 1 (net +1)', () => {
    const g = game();
    hit(g);
    expect(kind(g)).toBe('choose');
    // the two drawn cards are already in hand when the trash is chosen
    expect(hand(g, 'p1')).toEqual([SC.marco, SC.sai, SC.thatch].sort());
    choose(g, [g.find('p1', 'hand', SC.thatch)]);
    expect(hand(g, 'p1')).toEqual([SC.marco, SC.sai].sort());
    expect(trash(g, 'p1')).toEqual([SC.thatch]);
    expect(kind(g)).toBe('main');
  });

  it('the trashed card may be any card of the hand, the old one too', () => {
    const g = game();
    hit(g);
    expect(choiceCards(g)).toEqual([SC.marco, SC.sai, SC.thatch].sort());
    choose(g, [g.find('p1', 'hand', SC.sai)]);
    expect(trash(g, 'p1')).toEqual([SC.sai]);
  });

  it('[DON!! x1]: with no DON!! given to Bonney nothing is drawn', () => {
    const g = game({}, 0);
    hit(g);
    expect(kind(g)).toBe('main');
    expect(hand(g, 'p1')).toEqual([SC.sai]);
  });

  it('[Once Per Turn]: a second Life removal in the same turn draws nothing more', () => {
    const g = game();
    hit(g);
    choose(g, [g.find('p1', 'hand', SC.thatch)]);
    const handAfterFirst = hand(g, 'p1');
    hit(g, g.find('p1', 'characters', SC.hajrudin));
    expect(kind(g)).toBe('main');
    expect(hand(g, 'p1')).toEqual(handAfterFirst);
    expect(g.life('p2')).toBe(2);
  });

  it('[Once Per Turn] resets: it works again on my next turn', () => {
    const g = game();
    hit(g);
    choose(g, [g.find('p1', 'hand', SC.thatch)]);
    endTurn(g);
    endTurn(g);
    // Bonney still carries 1 DON!!? DON!! given stay; the refresh returns them. Give one again.
    const bonney = g.find('p1', 'characters', BONNEY);
    if (g.card(bonney).don < 1) act(g, { type: 'giveDon', target: bonney });
    const before = hand(g, 'p1').length;
    hit(g);
    expect(kind(g)).toBe('choose');
    expect(hand(g, 'p1').length).toBe(before + 2);
  });

  it('[Your Turn]: on the opponent’s turn, my own Life being removed does nothing (it is not opposing Life)', () => {
    const g = theirTurn(
      side(SC.luffy, YELLOW, {
        characters: [{ card: BONNEY, don: 1 }],
        life: [RED, RED, RED],
        deck: [SC.marco, SC.thatch, SC.kingdew],
      }),
      side(SC.crocodile, 'OP02-060', { life: [RED, RED] }),
    );
    attack(g, g.leader('p2'), g.leader('p1'));
    passBlock(g);
    passCounter(g);
    expect(kind(g)).toBe('main');
    expect(hand(g, 'p1')).toEqual([RED]);
  });

  it('[Trigger]: revealed from Life it draws 2 and trashes 1, with no DON!! needed', () => {
    const g = theirTurn(
      side(SC.luffy, YELLOW, {
        life: [BONNEY, RED],
        deck: [SC.marco, SC.thatch, SC.kingdew],
        hand: [SC.sai],
      }),
      side(SC.crocodile, 'OP02-060', { life: [RED, RED] }),
    );
    attack(g, g.leader('p2'), g.leader('p1'));
    passBlock(g);
    passCounter(g);
    act(g, { type: 'trigger', activate: true });
    expect(kind(g)).toBe('choose');
    expect(hand(g, 'p1')).toEqual([SC.marco, SC.sai, SC.thatch].sort());
    choose(g, [g.find('p1', 'hand', SC.marco)]);
    // the Trigger card itself is trashed once it has resolved
    expect(trash(g, 'p1')).toContain(SC.marco);
    expect(hand(g, 'p1')).toEqual([SC.sai, SC.thatch].sort());
  });

  it('the Life card removed by damage goes to the opponent’s hand as usual', () => {
    const g = game();
    hit(g);
    choose(g, [g.find('p1', 'hand', SC.thatch)]);
    expect(g.zone('p2', 'hand').map((c) => c.card)).toEqual([SC.kingdew]);
    expect(g.life('p2')).toBe(3);
  });
});
