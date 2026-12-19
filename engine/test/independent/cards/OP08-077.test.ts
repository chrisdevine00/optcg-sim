/**
 * OP08-077 Conquest of the Sea (Event, Purple, cost 6, types Animal Kingdom Pirates / The Four
 * Emperors / Big Mom Pirates).
 *
 * Card text (cards/data):
 *   "[Main] DON!! −2 (You may return the specified number of DON!! cards from your field to your DON!!
 *    deck.): If your Leader has the [Animal Kingdom Pirates] or [Big Mom Pirates] type, K.O. up to 2
 *    of your opponent's Characters with a cost of 6 or less."
 *
 * Rules: DON!! −2 is a cost paid before the effect (CR 8-1-3); the Leader condition is read when the
 * effect resolves; "up to 2" (CR 8-4-4-1); "6 or less" is inclusive.
 */
import { describe, expect, it } from 'vitest';
import { act, play } from '../helpers.ts';
import { choiceCards, choose, chooseNone, donOf, kind, offered } from './kit.ts';
import { board, myTurn, RED, SC, side, trash } from './helpers-op08-ind-g1.ts';
import type { PlayerSpec } from '@optcg/engine';
import type { TestGame } from '../../fixtures/index.ts';

const EVT = 'OP08-077';
const PURPLE = 'ST05-007';

function game(
  p1: Partial<PlayerSpec> = {},
  p2: Partial<PlayerSpec> = {},
  leader: string = SC.katakuriLeader,
) {
  return myTurn(
    side(leader, PURPLE, { hand: [EVT], costArea: { active: 6, rested: 2 }, ...p1 }),
    // costs: Sai 2, Thatch 6, Kingdew 5, LittleOars 7
    side(SC.luffy, RED, { characters: [SC.sai, SC.thatch, SC.kingdew, SC.littleOars], ...p2 }),
  );
}

function cast(g: TestGame): void {
  play(g, g.find('p1', 'hand', EVT));
  act(g, { type: 'optional', accept: true });
}

describe('OP08-077 Conquest of the Sea: [Main] DON!! −2: K.O. up to 2 opposing Characters with cost 6 or less', () => {
  it('happy path (Big Mom Pirates Leader): two Characters are K.O.’d', () => {
    const g = game();
    cast(g);
    choose(g, [g.find('p2', 'characters', SC.thatch), g.find('p2', 'characters', SC.sai)]);
    expect(trash(g, 'p2').sort()).toEqual([SC.sai, SC.thatch].sort());
    expect(board(g, 'p2')).toEqual([SC.kingdew, SC.littleOars]);
  });

  it('an Animal Kingdom Pirates Leader also satisfies the condition', () => {
    const g = game({}, {}, SC.kaidoLeader);
    cast(g);
    choose(g, [g.find('p2', 'characters', SC.kingdew)]);
    expect(trash(g, 'p2')).toEqual([SC.kingdew]);
  });

  it('DON!! −2 is paid: two DON!! go back to the DON!! deck', () => {
    const g = game();
    const before = donOf(g, 'p1');
    cast(g);
    chooseNone(g);
    expect(donOf(g, 'p1').deck).toBe(before.deck + 2);
    expect(donOf(g, 'p1').rested).toBe(6);
  });

  it('"6 or less" is inclusive: cost 6 is offered, cost 7 is not', () => {
    const g = game();
    cast(g);
    expect(choiceCards(g)).toEqual([SC.sai, SC.thatch, SC.kingdew].sort());
    chooseNone(g);
  });

  it('"up to 2": a third Character cannot be chosen', () => {
    const g = game();
    cast(g);
    choose(g, [g.find('p2', 'characters', SC.sai), g.find('p2', 'characters', SC.thatch)]);
    expect(kind(g)).toBe('main');
    expect(board(g, 'p2')).toContain(SC.kingdew);
  });

  it('"up to 2": a single Character may be chosen', () => {
    const g = game();
    cast(g);
    choose(g, [g.find('p2', 'characters', SC.thatch)]);
    expect(board(g, 'p2')).toHaveLength(3);
  });

  it('choosing none K.O.s nothing (the DON!! cost was still paid)', () => {
    const g = game();
    cast(g);
    chooseNone(g);
    expect(board(g, 'p2')).toHaveLength(4);
  });

  it('the Leader condition: with a Leader of neither type nothing is K.O.’d', () => {
    const g = game({}, {}, SC.crocodile);
    play(g, g.find('p1', 'hand', EVT));
    if (offered(g, 'p1')) act(g, { type: 'optional', accept: true });
    if (kind(g) === 'choose' && choiceCards(g).length)
      choose(g, [g.find('p2', 'characters', SC.sai)]);
    expect(board(g, 'p2')).toHaveLength(4);
  });

  it('declining the DON!! −2 uses nothing', () => {
    const g = game();
    play(g, g.find('p1', 'hand', EVT));
    act(g, { type: 'optional', accept: false });
    expect(board(g, 'p2')).toHaveLength(4);
    expect(donOf(g, 'p1').deck).toBe(2);
  });

  it('the DON!! that paid the event’s own cost are still on the field and can be returned for DON!! −2', () => {
    const g = game({ costArea: { active: 6, rested: 0 } });
    cast(g);
    chooseNone(g);
    expect(donOf(g, 'p1')).toMatchObject({ active: 0, rested: 4, deck: 6 });
  });

  it('the Event card goes to the trash after it resolves', () => {
    const g = game();
    cast(g);
    chooseNone(g);
    expect(trash(g, 'p1')).toEqual([EVT]);
  });
});
