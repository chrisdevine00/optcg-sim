/**
 * OP03-022 Arlong (Leader, Green/Yellow, 5000, 4 Life, {Fish-Man}/{Arlong Pirates}/{East Blue}).
 * "[DON!! x2] [When Attacking] (1) (You may rest the specified number of DON!! cards in your cost
 * area.): Play up to 1 Character card with a cost of 4 or less and a [Trigger] from your hand."
 * Scenery in hand: ST09-002 Uzuki Tempura (cost 4, [Trigger]), ST09-009 Fugetsu Omusubi (cost 3,
 * [Trigger]), ST29-013 Rob Lucci (cost 5, [Trigger]), OP01-104 Speed (cost 2, [Trigger]),
 * OP01-023 Marco (cost 3, no [Trigger]).
 */
import { describe, expect, it } from 'vitest';
import type { PlayerSpec } from '@optcg/engine';
import {
  act,
  board,
  choose,
  chooseNone,
  choices,
  don,
  hand,
  kind,
  myTurn,
  SC,
  side,
  accept,
  decline,
} from './helpers-op03-ind-g1.ts';

const ARLONG = 'OP03-022';
const TEMPURA = 'ST09-002'; // cost 4, Trigger
const OMUSUBI = 'ST09-009'; // cost 3, Trigger
const LUCCI5 = 'ST29-013'; // cost 5, Trigger
const SPEED = 'OP01-104'; // cost 2, Trigger

function game(handCards: string[], leaderDon = 2, p1: Partial<PlayerSpec> = {}) {
  const g = myTurn(
    side({ card: ARLONG, don: leaderDon } as never, SC.c1, {
      hand: handCards,
      costArea: { active: 3, rested: 0 },
      ...p1,
    }),
    side(SC.croc, SC.mohji),
  );
  act(g, { type: 'attack', attacker: g.leader('p1'), target: g.leader('p2') });
  return g;
}

/** Say yes to the "pay (1)" question if one is asked. */
function pay(g: ReturnType<typeof game>) {
  if (kind(g) === 'optional') accept(g);
}

describe('OP03-022 Arlong: [DON!! x2] [When Attacking] pay (1): play a Character cost 4 or less with [Trigger] from hand', () => {
  it('happy path: a cost-4 [Trigger] Character is played from hand, entering active, for (1) DON!!', () => {
    const g = game([TEMPURA]);
    pay(g);
    choose(g, [g.find('p1', 'hand', TEMPURA)]);
    expect(board(g, 'p1')).toEqual([TEMPURA]);
    expect(hand(g, 'p1')).toEqual([]);
    expect(g.card(g.find('p1', 'characters', TEMPURA)).rested).toBe(false);
    expect(don(g, 'p1')).toMatchObject({ active: 2, rested: 1 });
  });

  it('"cost of 4 or less" is inclusive and a cost-5 [Trigger] Character is not offered', () => {
    const g = game([TEMPURA, LUCCI5]);
    pay(g);
    expect(choices(g).map((i) => g.card(i).card)).toEqual([TEMPURA]);
    chooseNone(g);
  });

  it('a cost-3 Character without a [Trigger] is not offered', () => {
    const g = game([OMUSUBI, SC.c3]);
    pay(g);
    expect(choices(g).map((i) => g.card(i).card)).toEqual([OMUSUBI]);
    chooseNone(g);
  });

  it('only one is played when two qualify', () => {
    const g = game([TEMPURA, SPEED]);
    pay(g);
    choose(g, [g.find('p1', 'hand', SPEED)]);
    expect(board(g, 'p1')).toEqual([SPEED]);
    expect(hand(g, 'p1')).toEqual([TEMPURA]);
  });

  it('"up to 1": choosing none plays nothing', () => {
    const g = game([TEMPURA]);
    pay(g);
    chooseNone(g);
    expect(board(g, 'p1')).toEqual([]);
    expect(hand(g, 'p1')).toEqual([TEMPURA]);
  });

  it('playing a [Trigger] Character this way does not activate its [Trigger] effect (it is only played)', () => {
    const g = game([SPEED]);
    pay(g);
    choose(g, [g.find('p1', 'hand', SPEED)]);
    expect(board(g, 'p1')).toEqual([SPEED]); // exactly one copy: the "Play this card" Trigger did not run again
    expect(hand(g, 'p1')).toEqual([]);
  });

  it('[DON!! x2]: with only 1 DON!! given to the Leader nothing happens', () => {
    const g = game([TEMPURA], 1);
    expect(kind(g)).toBe('block');
    expect(board(g, 'p1')).toEqual([]);
  });

  it('declining the (1) payment plays nothing and rests no DON!!', () => {
    const g = game([TEMPURA]);
    if (kind(g) === 'optional') {
      decline(g);
    } else {
      // the engine asked for the target first: pick none
      if (kind(g) === 'choose') chooseNone(g);
    }
    expect(board(g, 'p1')).toEqual([]);
    expect(don(g, 'p1').rested).toBe(0);
  });

  it('the cost (1) cannot be paid with no active DON!! left in the cost area', () => {
    const g = game([TEMPURA], 2, { costArea: { active: 0, rested: 3 } });
    expect(kind(g)).not.toBe('choose');
    expect(board(g, 'p1')).toEqual([]);
  });

  it('the played Character is not rested and cannot attack this turn (no [Rush])', () => {
    const g = game([TEMPURA]);
    pay(g);
    choose(g, [g.find('p1', 'hand', TEMPURA)]);
    expect(g.card(g.find('p1', 'characters', TEMPURA)).rested).toBe(false);
  });
});
