/**
 * OP08-119 Kaido & Linlin (Character, Purple, cost 10, 12000, no Counter, types Animal Kingdom
 * Pirates / The Four Emperors / Big Mom Pirates).
 *
 * Card text (cards/data):
 *   "[When Attacking] DON!! −10: K.O. all Characters other than this Character. Then, add up to 1 card
 *    from the top of your deck to the top of your Life cards and trash up to 1 card from the top of
 *    your opponent's Life cards."
 *
 * Rules: DON!! −10 is a cost (CR 8-1-3) needing 10 DON!! on the field; "all Characters" means both
 * players' Characters, except this one; "up to 1" (CR 8-4-4-1); trashing a Life card moves it to the
 * trash, not the hand (so no [Trigger], CR 10-2-?).
 */
import { describe, expect, it } from 'vitest';
import { act, attack, noDefence } from '../helpers.ts';
import { donOf, kind, offered, skipUnusable } from './kit.ts';
import { board, myTurn, RED, SC, side, trash } from './helpers-op08-ind-g1.ts';
import type { PlayerSpec } from '@optcg/engine';
import type { TestGame } from '../../fixtures/index.ts';

const KL = 'OP08-119';
const PURPLE = 'ST05-007';

function game(p1: Partial<PlayerSpec> = {}, p2: Partial<PlayerSpec> = {}) {
  return myTurn(
    side(SC.katakuriLeader, PURPLE, {
      characters: [KL, SC.sai, SC.smoothie],
      deck: [SC.marco, SC.thatch, SC.kingdew],
      life: [SC.sai],
      costArea: { active: 10, rested: 0 },
      ...p1,
    }),
    side(SC.luffy, RED, {
      life: [SC.kingdew, SC.hajrudin, RED],
      characters: [SC.hajrudin, SC.littleOars],
      ...p2,
    }),
  );
}

const swing = (g: TestGame) => attack(g, g.find('p1', 'characters', KL), g.leader('p2'));
const lifeCards = (g: TestGame, p: 'p1' | 'p2') => g.zone(p, 'life').map((c) => c.card);

/** Attack, pay DON!! −10 and say yes to both "up to 1" steps. */
function fire(g: TestGame): void {
  swing(g);
  act(g, { type: 'optional', accept: true });
  act(g, { type: 'optional', accept: true });
  act(g, { type: 'optional', accept: true });
}

describe('OP08-119 Kaido & Linlin: [When Attacking] DON!! −10: K.O. all other Characters, add a deck card to my Life, trash an opposing Life card', () => {
  it('K.O.s every other Character on both sides and keeps itself', () => {
    const g = game();
    fire(g);
    expect(board(g, 'p1')).toEqual([KL]);
    expect(board(g, 'p2')).toEqual([]);
    expect(trash(g, 'p1').sort()).toEqual([SC.sai, SC.smoothie].sort());
    expect(trash(g, 'p2')).toContain(SC.hajrudin);
    expect(trash(g, 'p2')).toContain(SC.littleOars);
  });

  it('pays DON!! −10: all 10 DON!! return to the DON!! deck', () => {
    const g = game();
    fire(g);
    expect(donOf(g, 'p1')).toMatchObject({ active: 0, rested: 0, given: 0, deck: 10 });
  });

  it('adds the top card of my deck to the top of my Life', () => {
    const g = game();
    fire(g);
    expect(lifeCards(g, 'p1')).toEqual([SC.marco, SC.sai]);
    expect(g.zone('p1', 'deck')[0]!.card).toBe(SC.thatch);
  });

  it('trashes the top Life card of the opponent (it goes to the trash, not the hand)', () => {
    const g = game();
    fire(g);
    expect(trash(g, 'p2')).toContain(SC.kingdew);
    expect(g.zone('p2', 'hand').map((c) => c.card)).not.toContain(SC.kingdew);
    // 3 Life, one trashed by the effect; the attack's damage is still to come
    expect(g.life('p2')).toBe(2);
  });

  it('declining DON!! −10 does nothing: no K.O., no Life changes, DON!! kept', () => {
    const g = game();
    swing(g);
    act(g, { type: 'optional', accept: false });
    noDefence(g);
    expect(board(g, 'p1')).toHaveLength(3);
    expect(board(g, 'p2')).toHaveLength(2);
    expect(donOf(g, 'p1').active).toBe(10);
    expect(g.life('p1')).toBe(1);
  });

  it('with only 9 DON!! the cost cannot be paid', () => {
    const g = game({ costArea: { active: 9, rested: 0 } });
    swing(g);
    skipUnusable(g, 'p1');
    expect(offered(g, 'p1')).toBe(false);
    noDefence(g);
    expect(board(g, 'p1')).toHaveLength(3);
    expect(board(g, 'p2')).toHaveLength(2);
  });

  it('"up to 1": declining the deck-to-Life step leaves my Life and deck alone', () => {
    const g = game();
    swing(g);
    act(g, { type: 'optional', accept: true });
    act(g, { type: 'optional', accept: false });
    act(g, { type: 'optional', accept: true });
    expect(lifeCards(g, 'p1')).toEqual([SC.sai]);
    expect(g.zone('p1', 'deck')[0]!.card).toBe(SC.marco);
    expect(trash(g, 'p2')).toContain(SC.kingdew);
  });

  it('"up to 1": declining the Life trash leaves the opponent’s Life untouched by the effect', () => {
    const g = game();
    swing(g);
    act(g, { type: 'optional', accept: true });
    act(g, { type: 'optional', accept: true });
    act(g, { type: 'optional', accept: false });
    expect(trash(g, 'p2')).not.toContain(SC.kingdew);
    expect(lifeCards(g, 'p2')[0]).toBe(SC.kingdew);
    expect(g.life('p2')).toBe(3);
  });

  it('the attack goes on after the effect: the battle then hits the Leader', () => {
    const g = game();
    swing(g);
    act(g, { type: 'optional', accept: true });
    act(g, { type: 'optional', accept: true });
    act(g, { type: 'optional', accept: true });
    expect(kind(g)).toBe('block');
  });
});
