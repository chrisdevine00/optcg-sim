/**
 * OP08-079 Kaido (Character, Black, cost 9, 9000, no Counter, Strike, Animal Kingdom Pirates / Former Rocks Pirates).
 *
 * Card text: "[Activate:Main] [Once Per Turn] You may trash 1 card from your hand: If this Character
 * was played on this turn, trash up to 1 of your opponent's Characters with a cost of 7 or less.
 * Then, your opponent trashes 1 card from their hand."
 *
 * Official Q&A (qa_op08 Q19): the effect can be activated and the card trashed on any later turn;
 * in that case nothing happens after the trash.
 */
import { describe, expect, it } from 'vitest';
import type { PlayerSpec } from '@optcg/engine';
import {
  activate,
  canActivate,
  choiceCards,
  choose,
  chooseNone,
  decider,
  donOf,
  LEAD,
  myTurn,
  payWith,
  RED,
  side,
  kind,
} from './kit.ts';
import { charsOf, handOf, LD, NO, trashOf, WB } from './helpers-op08-ind-g3.ts';

const KAIDO = 'OP08-079';

function game(playedThisTurn: boolean, p1: Partial<PlayerSpec> = {}, p2: Partial<PlayerSpec> = {}) {
  return myTurn(
    side(LD.blackLuffy, NO.sterry2, {
      characters: [{ card: KAIDO, playedThisTurn }],
      hand: [NO.sai2, NO.hajrudin4],
      ...p1,
    }),
    side(LEAD.luffy, RED, {
      characters: [WB.curiel7, NO.issho8, NO.sai2],
      hand: [NO.mohji1, NO.sunny1],
      ...p2,
    }),
  );
}
const kaido = (g: ReturnType<typeof game>) => g.find('p1', 'characters', KAIDO);

/** Activate, pay the hand cost with `card`, and leave the game at the target pick. */
function start(g: ReturnType<typeof game>, card = NO.sai2) {
  activate(g, kaido(g));
  payWith(g, [g.find('p1', 'hand', card)]);
}

describe('OP08-079 Kaido: [Activate: Main] [Once Per Turn] trash 1 from hand: (if played this turn) trash a cost <= 7 Character, then the opponent trashes 1', () => {
  it('happy path: hand card trashed, a cost-7 Character trashed, then the opponent trashes 1 card of their choice', () => {
    const g = game(true);
    start(g);
    choose(g, [g.find('p2', 'characters', WB.curiel7)]);
    expect(decider(g)).toBe('p2');
    choose(g, [g.find('p2', 'hand', NO.sunny1)]);
    expect(trashOf(g, 'p1')).toEqual([NO.sai2]);
    expect(trashOf(g, 'p2').sort()).toEqual([WB.curiel7, NO.sunny1].sort());
    expect(handOf(g, 'p2')).toEqual([NO.mohji1]);
  });

  it('cost limit: cost 7 and 2 are offered, the cost-8 Character is not', () => {
    const g = game(true);
    start(g);
    expect(choiceCards(g).sort()).toEqual([WB.curiel7, NO.sai2].sort());
  });

  it('the Character is trashed, not K.O.d: a [On K.O.] Character does not react', () => {
    const g = game(
      true,
      {},
      { characters: [{ card: 'OP08-066' }], costArea: { active: 1, rested: 0 } },
    );
    start(g);
    choose(g, [g.find('p2', 'characters', 'OP08-066')]);
    choose(g, [g.find('p2', 'hand', NO.mohji1)]);
    expect(donOf(g, 'p2').rested).toBe(0);
    expect(donOf(g, 'p2').deck).toBe(9);
    expect(trashOf(g, 'p2')).toContain('OP08-066');
  });

  it('Q19: not played this turn: the hand card is still trashed, but nothing else happens', () => {
    const g = game(false);
    expect(canActivate(g, kaido(g))).toBe(true);
    start(g);
    if (kind(g) !== 'main') chooseNone(g);
    expect(trashOf(g, 'p1')).toEqual([NO.sai2]);
    expect(charsOf(g, 'p2')).toHaveLength(3);
    expect(handOf(g, 'p2')).toHaveLength(2);
    expect(kind(g)).toBe('main');
  });

  it('"up to 1": choosing no Character still makes the opponent trash 1 card (it is part of the same effect)', () => {
    const g = game(true);
    start(g);
    chooseNone(g);
    expect(decider(g)).toBe('p2');
    choose(g, [g.find('p2', 'hand', NO.mohji1)]);
    expect(charsOf(g, 'p2')).toHaveLength(3);
    expect(handOf(g, 'p2')).toEqual([NO.sunny1]);
  });

  it('the opponent trashes exactly 1 card, and chooses which', () => {
    const g = game(true);
    start(g);
    choose(g, [g.find('p2', 'characters', NO.sai2)]);
    expect(decider(g)).toBe('p2');
    expect(choiceCards(g).sort()).toEqual([NO.mohji1, NO.sunny1].sort());
  });

  it('an opponent with an empty hand trashes nothing and the effect ends', () => {
    const g = game(true, {}, { hand: [] });
    start(g);
    choose(g, [g.find('p2', 'characters', NO.sai2)]);
    expect(kind(g)).toBe('main');
    expect(charsOf(g, 'p2')).toHaveLength(2);
  });

  it('[Once Per Turn]: it cannot be activated a second time in the same turn', () => {
    const g = game(true);
    start(g);
    choose(g, [g.find('p2', 'characters', NO.sai2)]);
    choose(g, [g.find('p2', 'hand', NO.mohji1)]);
    expect(canActivate(g, kaido(g))).toBe(false);
  });

  it('the cost needs a card in hand: with an empty hand it cannot be activated', () => {
    const g = game(true, { hand: [] });
    expect(canActivate(g, kaido(g))).toBe(false);
  });
});
