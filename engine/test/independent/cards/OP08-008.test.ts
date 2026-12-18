/**
 * OP08-008 Dalton (Character, Red, cost 5, 6000, Counter +1000, type Drum Kingdom).
 *
 * Card text (cards/data):
 *   "[On Play] Give up to 1 of your opponent's Characters −1000 power during this turn.
 *    [DON!! x1] [Activate: Main] [Once Per Turn] You may add 1 card from the top of your Life cards
 *    to your hand: This Character gains [Rush] during this turn. (This card can attack on the turn
 *    in which it is played.)"
 *
 * Rules: [DON!! x1] needs 1 DON!! given to Dalton; the Life card is a cost, paid first (CR 8-1-3),
 * the top card goes to the hand (no [Trigger], CR 10-2-?); [Once Per Turn] (CR 8-3-1-3?); "during
 * this turn" ends with the turn; [Rush] lets a Character attack the turn it was played (CR 3-7-4).
 */
import { describe, expect, it } from 'vitest';
import { endTurn, play } from '../helpers.ts';
import { activate, canActivate, canAttackAny, choose, chooseNone, kind } from './kit.ts';
import { board, hand, myTurn, RED, SC, side } from './helpers-op08-ind-g1.ts';
import type { PlayerSpec } from '@optcg/engine';
import type { TestGame } from '../../fixtures/index.ts';

const DALTON = 'OP08-008';

function onField(don = 1, p1: Partial<PlayerSpec> = {}) {
  return myTurn(
    side(SC.luffy, RED, {
      characters: [{ card: DALTON, don, playedThisTurn: true }],
      life: [SC.kingdew, SC.sai, SC.marco],
      ...p1,
    }),
    side(SC.crocodile, 'OP02-060', { characters: [SC.marco, SC.sai] }),
  );
}

const dalton = (g: TestGame) => g.find('p1', 'characters', DALTON);

describe('OP08-008 Dalton: [On Play] −1000; [DON!! x1] [Activate: Main] [Once Per Turn] Life card to hand: gains [Rush]', () => {
  it('[On Play]: an opposing Character gets −1000 power', () => {
    const g = myTurn(
      side(SC.luffy, RED, { hand: [DALTON], costArea: { active: 5, rested: 0 } }),
      side(SC.crocodile, 'OP02-060', { characters: [SC.marco, SC.sai] }),
    );
    play(g, g.find('p1', 'hand', DALTON));
    choose(g, [g.find('p2', 'characters', SC.marco)]);
    expect(g.power(g.find('p2', 'characters', SC.marco))).toBe(4000);
    expect(g.power(g.find('p2', 'characters', SC.sai))).toBe(4000);
  });

  it('[On Play] "up to 1": choosing none changes nothing; and the −1000 ends with the turn', () => {
    const g = myTurn(
      side(SC.luffy, RED, { hand: [DALTON], costArea: { active: 5, rested: 0 } }),
      side(SC.crocodile, 'OP02-060', { characters: [SC.marco] }),
    );
    play(g, g.find('p1', 'hand', DALTON));
    choose(g, [g.find('p2', 'characters', SC.marco)]);
    endTurn(g);
    expect(g.power(g.find('p2', 'characters', SC.marco))).toBe(5000);
  });

  it('without Rush a Dalton played this turn cannot attack', () => {
    const g = onField();
    expect(canAttackAny(g, dalton(g))).toBe(false);
  });

  it('[DON!! x1]: with no DON!! given, the activation is not offered', () => {
    const g = onField(0);
    expect(canActivate(g, dalton(g))).toBe(false);
  });

  it('activating adds the top Life card to my hand as the cost and grants [Rush]: it can then attack', () => {
    const g = onField();
    activate(g, dalton(g));
    expect(hand(g, 'p1')).toEqual([SC.kingdew]);
    expect(g.life('p1')).toBe(2);
    expect(g.card(dalton(g)).keywords).toContain('Rush');
    expect(canAttackAny(g, dalton(g))).toBe(true);
  });

  it('the Life card taken is the top one (the others stay in order)', () => {
    const g = onField();
    activate(g, dalton(g));
    expect(g.zone('p1', 'life').map((c) => c.card)).toEqual([SC.sai, SC.marco]);
  });

  it('[Once Per Turn]: it cannot be activated a second time in the same turn', () => {
    const g = onField();
    activate(g, dalton(g));
    expect(canActivate(g, dalton(g))).toBe(false);
    expect(g.life('p1')).toBe(2);
  });

  it('[Rush] lasts this turn only: it is gone from the keywords next turn', () => {
    const g = onField();
    activate(g, dalton(g));
    endTurn(g);
    endTurn(g);
    expect(g.card(dalton(g)).keywords).not.toContain('Rush');
  });

  it('with no Life cards the cost cannot be paid, so no [Rush] is gained', () => {
    const g = onField(1, { life: [] });
    if (canActivate(g, dalton(g))) {
      activate(g, dalton(g));
      if (kind(g) === 'choose') chooseNone(g);
    }
    expect(g.card(dalton(g)).keywords).not.toContain('Rush');
    expect(canAttackAny(g, dalton(g))).toBe(false);
    expect(board(g, 'p1')).toEqual([DALTON]);
  });
});
