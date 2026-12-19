/**
 * P-051 Shanks (Blue Character, cost 7, 9000, no Counter).
 * Card text: "[When Attacking] You may trash any number of cards from your hand. This Character gains
 * +1000 power during this battle for every card trashed."
 */
import { describe, expect, it } from 'vitest';
import {
  accept,
  attack,
  C,
  canFinish,
  choose,
  chooseNone,
  decision,
  decline,
  inst,
  kind,
  LD,
  myTurn,
  passBlock,
  passCounter,
  side,
} from './helpers-p2-ind-g1.ts';

const ME = 'P-051';

function game(hand: string[]) {
  const g = myTurn(side(LD.luffy, C.gordon, { characters: [ME], hand }), side(LD.kaido, C.mohji));
  attack(g, inst(g, 'p1', 'characters', ME), g.leader('p2'));
  return g;
}
type G = ReturnType<typeof game>;
const pw = (g: G) => g.power(inst(g, 'p1', 'characters', ME));
const trash = (g: G) =>
  g
    .zone('p1', 'trash')
    .map((c) => c.card)
    .sort();

/** Accept if asked "you may", then trash the given hand cards. */
function trashCards(g: G, cards: string[]) {
  if (kind(g) === 'optional') accept(g);
  if (cards.length)
    choose(
      g,
      cards.map((c) => g.find('p1', 'hand', c)),
    );
  else chooseNone(g);
}

describe('P-051 Shanks [When Attacking]: trash any number of cards, +1000 each this battle', () => {
  it('trashing 2 cards: 9000 + 2000 = 11000 during the battle', () => {
    const g = game([C.c2, C.c3, C.c4]);
    trashCards(g, [C.c2, C.c3]);
    expect(pw(g)).toBe(11000);
    expect(trash(g)).toEqual([C.c2, C.c3].sort());
    expect(g.zone('p1', 'hand').map((c) => c.card)).toEqual([C.c4]);
  });

  it('trashing 1 card: +1000', () => {
    const g = game([C.c2, C.c3]);
    trashCards(g, [C.c3]);
    expect(pw(g)).toBe(10000);
  });

  it('"any number": the whole hand may be trashed (3 cards: +3000)', () => {
    const g = game([C.c2, C.c3, C.c4]);
    trashCards(g, [C.c2, C.c3, C.c4]);
    expect(pw(g)).toBe(12000);
    expect(g.zone('p1', 'hand')).toHaveLength(0);
  });

  it('"any number" includes zero: choosing no card gives no bonus', () => {
    const g = game([C.c2, C.c3]);
    if (kind(g) === 'optional') accept(g);
    if (canFinish(g)) chooseNone(g);
    expect(pw(g)).toBe(9000);
    expect(trash(g)).toEqual([]);
  });

  it('"You may": declining trashes nothing and gives no bonus', () => {
    const g = game([C.c2, C.c3]);
    if (kind(g) === 'optional') decline(g);
    else chooseNone(g);
    expect(pw(g)).toBe(9000);
    expect(g.zone('p1', 'hand')).toHaveLength(2);
  });

  it('every hand card is a candidate (2 cards in hand: both pickable)', () => {
    const g = game([C.c2, C.c3]);
    if (kind(g) === 'optional') accept(g);
    const picks = g.legal().filter((a) => a.type === 'pick');
    expect(picks).toHaveLength(2);
    expect(decision(g)?.max ?? 2).toBeGreaterThanOrEqual(2);
  });

  it('"during this battle": the bonus is gone after the battle', () => {
    const g = game([C.c2, C.c3]);
    trashCards(g, [C.c2, C.c3]);
    passBlock(g);
    passCounter(g);
    expect(pw(g)).toBe(9000);
  });

  it('empty hand: nothing to trash, power stays 9000 and the attack goes on', () => {
    const g = game([]);
    if (kind(g) === 'optional') accept(g);
    if (kind(g) === 'choose' && canFinish(g)) chooseNone(g);
    expect(pw(g)).toBe(9000);
    expect(kind(g)).toBe('block');
  });

  it('the boosted power beats a 10000 blocker: Shanks 9000 +2000 survives a 10000 defender', () => {
    const g = myTurn(
      side(LD.luffy, C.gordon, { characters: [ME], hand: [C.c2, C.c3] }),
      side(LD.kaido, C.mohji, { characters: [{ card: 'OP12-005', rested: true }] }),
    );
    attack(g, inst(g, 'p1', 'characters', ME), inst(g, 'p2', 'characters', 'OP12-005'));
    trashCards(g, [C.c2, C.c3]);
    passBlock(g);
    passCounter(g);
    // 11000 vs 10000: the defender is K.O.'d, Shanks stays.
    expect(g.zone('p2', 'characters')).toHaveLength(0);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([ME]);
  });
});
