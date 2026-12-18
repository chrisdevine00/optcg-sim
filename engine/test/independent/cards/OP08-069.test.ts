/**
 * OP08-069 Charlotte Linlin (Character, Purple, cost 9, 9000, no Counter, types Big Mom Pirates /
 * Former Rocks Pirates).
 *
 * Card text (cards/data):
 *   "[On Play] DON!! −1, You may trash 1 card from your hand: Add up to 1 card from the top of your
 *    deck to the top of your Life cards. Then, add up to 1 of your opponent's Characters with a cost
 *    of 6 or less to the top or bottom of your opponent's Life cards face-up."
 *
 * Rules: costs (DON!! −1 and the trash) are paid before the effect (CR 8-1-3); a Character put into
 * Life leaves the field and sits in Life face-up (CR 3-10-2-1); "up to 1" (CR 8-4-4-1); a cost bound
 * "6 or less" is inclusive.
 */
import { describe, expect, it } from 'vitest';
import { act, play } from '../helpers.ts';
import { choiceCards, choose, chooseNone, donOf, kind, offered, skipUnusable } from './kit.ts';
import {
  board,
  hand,
  myTurn,
  optionIds,
  pickOpt,
  RED,
  SC,
  side,
  trash,
} from './helpers-op08-ind-g1.ts';
import type { PlayerSpec } from '@optcg/engine';
import type { TestGame } from '../../fixtures/index.ts';

const LINLIN = 'OP08-069';
const PURPLE = 'ST05-007';

function game(p1: Partial<PlayerSpec> = {}, p2: Partial<PlayerSpec> = {}) {
  return myTurn(
    side(SC.katakuriLeader, PURPLE, {
      hand: [LINLIN, SC.sai],
      deck: [SC.marco, SC.thatch, SC.kingdew],
      life: [SC.hajrudin, SC.hajrudin],
      costArea: { active: 9, rested: 1 },
      ...p1,
    }),
    // opposing costs: Sai 2, Thatch 6, LittleOars Jr. 7
    side(SC.luffy, RED, {
      life: [RED, RED],
      characters: [SC.sai, SC.thatch, SC.littleOars],
      ...p2,
    }),
  );
}

const lifeOf = (g: TestGame, p: 'p1' | 'p2') => g.zone(p, 'life').map((c) => [c.card, c.faceUp]);

/** Play Linlin and pay both costs (say yes, trash Sai). */
function payCosts(g: TestGame): void {
  play(g, g.find('p1', 'hand', LINLIN));
  act(g, { type: 'optional', accept: true });
  if (kind(g) === 'choose' && g.legal().some((a) => a.type === 'pick')) {
    act(g, { type: 'pick', choice: g.find('p1', 'hand', SC.sai) });
  }
}

describe('OP08-069 Charlotte Linlin: [On Play] DON!! −1, trash 1: top deck card to my Life, then an opposing Character into their Life', () => {
  it('both costs are paid: one DON!! returns to the DON!! deck and the chosen hand card is trashed', () => {
    const g = game();
    const before = donOf(g, 'p1');
    payCosts(g);
    expect(donOf(g, 'p1').deck).toBe(before.deck + 1);
    expect(trash(g, 'p1')).toEqual([SC.sai]);
  });

  it('the top card of the deck is added to the top of my Life face-down (not to my hand)', () => {
    const g = game();
    payCosts(g);
    act(g, { type: 'optional', accept: true });
    expect(lifeOf(g, 'p1')).toEqual([
      [SC.marco, false],
      [SC.hajrudin, false],
      [SC.hajrudin, false],
    ]);
    expect(hand(g, 'p1')).toEqual([]);
  });

  it('an opposing Character goes into their Life face-up at the top, leaving the field', () => {
    const g = game();
    payCosts(g);
    act(g, { type: 'optional', accept: true });
    choose(g, [g.find('p2', 'characters', SC.thatch)]);
    pickOpt(g, 'top');
    expect(lifeOf(g, 'p2')[0]).toEqual([SC.thatch, true]);
    expect(g.life('p2')).toBe(3);
    expect(board(g, 'p2')).not.toContain(SC.thatch);
  });

  it('bottom: the Character goes to the bottom of their Life, face-up', () => {
    const g = game();
    payCosts(g);
    act(g, { type: 'optional', accept: true });
    choose(g, [g.find('p2', 'characters', SC.sai)]);
    expect(optionIds(g).sort()).toEqual(['bottom', 'top']);
    pickOpt(g, 'bottom');
    const life = lifeOf(g, 'p2');
    expect(life[life.length - 1]).toEqual([SC.sai, true]);
    expect(life[0]).toEqual([RED, false]);
  });

  it('"6 or less" is inclusive: cost 6 is offered, cost 7 is not, and my own Characters never are', () => {
    const g = game({ characters: [SC.marco] });
    payCosts(g);
    act(g, { type: 'optional', accept: true });
    expect(choiceCards(g)).toEqual([SC.sai, SC.thatch].sort());
    chooseNone(g);
  });

  it('"up to 1": choosing no Character leaves their Life and board unchanged (my Life still grew)', () => {
    const g = game();
    payCosts(g);
    act(g, { type: 'optional', accept: true });
    chooseNone(g);
    expect(g.life('p2')).toBe(2);
    expect(g.life('p1')).toBe(3);
    expect(board(g, 'p2')).toHaveLength(3);
  });

  it('declining to pay uses nothing: no DON!! returned, no trash, no Life changes', () => {
    const g = game();
    const before = donOf(g, 'p1');
    play(g, g.find('p1', 'hand', LINLIN));
    act(g, { type: 'optional', accept: false });
    expect(donOf(g, 'p1').deck).toBe(before.deck);
    expect(trash(g, 'p1')).toEqual([]);
    expect(g.life('p1')).toBe(2);
    expect(g.life('p2')).toBe(2);
    expect(kind(g)).toBe('main');
  });

  it('with no other card in hand the "trash 1 card" cost cannot be paid, so nothing happens', () => {
    const g = game({ hand: [LINLIN] });
    play(g, g.find('p1', 'hand', LINLIN));
    skipUnusable(g, 'p1');
    expect(offered(g, 'p1')).toBe(false);
    expect(g.life('p1')).toBe(2);
    expect(g.life('p2')).toBe(2);
  });

  it('with no opposing Character of cost 6 or less, my Life still grows from the deck', () => {
    const g = game({}, { characters: [SC.littleOars] });
    payCosts(g);
    act(g, { type: 'optional', accept: true });
    if (kind(g) === 'choose') chooseNone(g);
    expect(g.life('p1')).toBe(3);
    expect(g.life('p2')).toBe(2);
    expect(board(g, 'p2')).toEqual([SC.littleOars]);
  });
});
