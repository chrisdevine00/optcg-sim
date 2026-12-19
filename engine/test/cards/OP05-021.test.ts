/** OP05-021 Revolutionary Army HQ. */
import { describe, expect, it } from 'vitest';
import { dec, expectDecision, hand, none, pick, V } from './helpers.ts';
import { activate, canPick, cardsOf, finishOrder, mk, offeredAb } from './helpers-a09g1.ts';

const ID = 'OP05-021';
const RA5 = 'OP05-012';
const RA4 = 'EB05-041';
const deck = [V.c1, RA5, V.c2, RA4, V.c3, V.c4];
const start = (hand: string[]) => mk({ stage: ID, hand, deck });

describe('OP05-021 Revolutionary Army HQ', () => {
  it('[Activate: Main]: trash 1 card from hand and rest the Stage; look at 3, add up to 1 {Revolutionary Army} card, the rest to the bottom', () => {
    const g = start([V.c5]);
    activate(g, g.find('p1', 'stage', ID), 'activate');
    pick(g, [g.find('p1', 'hand', V.c5)]);
    expectDecision(g, 'choose', 'p1');
    expect(canPick(g, g.find('p1', 'deck', RA5))).toBe(true);
    expect(canPick(g, g.find('p1', 'deck', RA4))).toBe(false); // 4th: not looked at
    pick(g, [g.find('p1', 'deck', RA5)]);
    finishOrder(g);
    expect(hand(g, 'p1')).toEqual([RA5]);
    expect(g.zone('p1', 'trash').map((c) => c.card)).toEqual([V.c5]);
    expect(g.card(g.find('p1', 'stage', ID)).rested).toBe(true);
    expect(cardsOf(g, 'p1', 'deck')[0]).toBe(RA4);
  });

  it('may take nothing: the 3 cards go to the bottom', () => {
    const g = start([V.c5]);
    activate(g, g.find('p1', 'stage', ID), 'activate');
    pick(g, [g.find('p1', 'hand', V.c5)]);
    none(g);
    finishOrder(g);
    expect(hand(g, 'p1')).toEqual([]);
    expect(cardsOf(g, 'p1', 'deck')).toHaveLength(deck.length);
    expect(cardsOf(g, 'p1', 'deck')[0]).toBe(RA4);
  });

  it('needs a card in hand to trash: with an empty hand it is not offered', () => {
    const g = start([]);
    expect(offeredAb(g, g.find('p1', 'stage', ID), 'activate')).toBe(false);
  });

  it('cannot be used again while rested', () => {
    const g = start([V.c5, V.c6]);
    const stage = g.find('p1', 'stage', ID);
    activate(g, stage, 'activate');
    pick(g, [g.find('p1', 'hand', V.c5)]);
    none(g);
    finishOrder(g);
    expect(dec(g)?.kind).toBe('main');
    expect(offeredAb(g, stage, 'activate')).toBe(false);
  });
});
