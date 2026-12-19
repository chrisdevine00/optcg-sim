/** OP02-092 Impel Down. */
import { describe, expect, it } from 'vitest';
import { BLUE, dec, expectDecision, hand, none, pick, V } from './helpers.ts';
import { activate, canPick, cardsOf, finishOrder, mk, offeredAb } from './helpers-a09g1.ts';

const ID = 'OP02-092';
const ID_CARD = 'OP02-088'; // {Impel Down}
const ID_BLUE = 'OP02-053'; // blue {Impel Down}
const deck = [V.c1, BLUE, ID_CARD, ID_BLUE, V.c3, V.c4];
const start = (h: string[]) => mk({ stage: ID, hand: h, deck });
const stage = (g: ReturnType<typeof start>) => g.find('p1', 'stage', ID);

describe('OP02-092 Impel Down', () => {
  it('[Activate: Main]: trash 1 card and rest the Stage; look at 3, add up to 1 {Impel Down} card, the rest to the bottom', () => {
    const g = start([V.c5]);
    activate(g, stage(g), 'activate');
    pick(g, [g.find('p1', 'hand', V.c5)]);
    expectDecision(g, 'choose', 'p1');
    expect(canPick(g, g.find('p1', 'deck', V.c1))).toBe(true);
    expect(canPick(g, g.find('p1', 'deck', BLUE))).toBe(false);
    expect(canPick(g, g.find('p1', 'deck', ID_CARD))).toBe(true);
    expect(canPick(g, g.find('p1', 'deck', ID_BLUE))).toBe(false); // 4th: not looked at
    pick(g, [g.find('p1', 'deck', ID_CARD)]);
    finishOrder(g);
    expect(hand(g, 'p1')).toEqual([ID_CARD]);
    expect(g.zone('p1', 'trash').map((c) => c.card)).toEqual([V.c5]);
    expect(g.card(stage(g)).rested).toBe(true);
    expect(cardsOf(g, 'p1', 'deck')[0]).toBe(ID_BLUE);
  });

  it('"up to 1": may take nothing, the 3 cards go to the bottom', () => {
    const g = start([V.c5]);
    activate(g, stage(g), 'activate');
    pick(g, [g.find('p1', 'hand', V.c5)]);
    none(g);
    finishOrder(g);
    expect(hand(g, 'p1')).toEqual([]);
    expect(cardsOf(g, 'p1', 'deck')).toHaveLength(deck.length);
    expect(cardsOf(g, 'p1', 'deck')[0]).toBe(ID_BLUE);
  });

  it('with an empty hand the cost cannot be paid: not offered', () => {
    const g = start([]);
    expect(offeredAb(g, stage(g), 'activate')).toBe(false);
  });

  it('cannot be used again while rested', () => {
    const g = start([V.c5, V.c6]);
    activate(g, stage(g), 'activate');
    pick(g, [g.find('p1', 'hand', V.c5)]);
    none(g);
    finishOrder(g);
    expect(dec(g)?.kind).toBe('main');
    expect(offeredAb(g, stage(g), 'activate')).toBe(false);
  });
});
