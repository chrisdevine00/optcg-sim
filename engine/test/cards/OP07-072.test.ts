/** OP07-072 Porche. */
import { describe, expect, it } from 'vitest';
import {
  accept,
  BLUE,
  decline,
  don,
  expectDecision,
  hand,
  none,
  payDon,
  pick,
  play,
} from './helpers.ts';
import { canPick, cardsOf, finishOrder, mk, PURPLE_LEADER, V } from './helpers-op07g1.ts';

const ID = 'OP07-072';
const ITO = 'OP07-060'; // {Foxy Pirates}, purple Character, 0 power
const deck = [V.c4, ITO, V.c1, BLUE, V.c2, V.c5, V.c6];

const start = (handCards: string[] = [ID, V.c2, V.c4]) =>
  mk({ leader: PURPLE_LEADER, hand: handCards, deck, costArea: { active: 5, rested: 0 } });

describe('OP07-072 Porche', () => {
  it('[On Play] DON!! −1: look at 5, add up to 1 {Foxy Pirates} card, put the rest at the bottom, then play up to 1 purple Character with 4000 power or less from your hand', () => {
    const g = start();
    play(g, ID);
    accept(g);
    payDon(g);
    expect(don(g, 'p1').deck).toBe(6);
    expect(canPick(g, g.find('p1', 'deck', ITO))).toBe(true);
    expect(canPick(g, g.find('p1', 'deck', V.c4))).toBe(false);
    pick(g, [g.find('p1', 'deck', ITO)]);
    finishOrder(g);
    expect(canPick(g, g.find('p1', 'hand', V.c2))).toBe(true); // purple, 4000
    expect(canPick(g, g.find('p1', 'hand', V.c4))).toBe(false); // 6000
    pick(g, [g.find('p1', 'hand', V.c2)]);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([ID, V.c2]);
    expect(cardsOf(g, 'p1', 'deck')[0]).toBe(V.c5); // the 6th card is now on top
  });

  it('the {Foxy Pirates} card just added may itself be the one played', () => {
    const g = start([ID]);
    play(g, ID);
    accept(g);
    payDon(g);
    pick(g, [g.find('p1', 'deck', ITO)]);
    finishOrder(g);
    pick(g, [g.find('p1', 'hand', ITO)]);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([ID, ITO]);
    expect(hand(g, 'p1')).toEqual([]);
  });

  it('a non-purple Character or a purple one over 4000 is not playable', () => {
    const g = start([ID, 'OP02-060', V.c5]);
    play(g, ID);
    accept(g);
    payDon(g);
    none(g); // take nothing from the deck
    finishOrder(g);
    expect(canPick(g, g.find('p1', 'hand', 'OP02-060'))).toBe(false); // blue
    expect(canPick(g, g.find('p1', 'hand', V.c5))).toBe(false); // 7000
    none(g);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([ID]);
  });

  it('the play is "up to 1": it may be declined', () => {
    const g = start();
    play(g, ID);
    accept(g);
    payDon(g);
    none(g);
    finishOrder(g);
    none(g);
    expect(hand(g, 'p1')).toEqual([V.c2, V.c4]);
  });

  it('declining the DON!! −1 does nothing at all', () => {
    const g = start();
    play(g, ID);
    decline(g);
    expectDecision(g, 'main', 'p1');
    expect(cardsOf(g, 'p1', 'deck')).toEqual(deck);
    expect(don(g, 'p1').deck).toBe(5);
    expect(hand(g, 'p1')).toEqual([V.c2, V.c4]);
  });
});
