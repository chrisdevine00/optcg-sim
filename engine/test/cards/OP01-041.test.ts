/** OP01-041 Kouzuki Momonosuke. */
import { describe, expect, it } from 'vitest';
import { dec, don, expectDecision, hand, none, pick, play } from './helpers.ts';
import {
  activate,
  AKAZAYA,
  canPick,
  cardsOf,
  finishOrder,
  mk,
  offeredAb,
  restedCard,
  V,
  WANO,
  WANO_RED,
} from './helpers-op01g2.ts';

const ID = 'OP01-041';
const AB = 'activate';
// Top 5: a green and a red {Land of Wano} card, a {Land of Wano} Character of cost 7, two others; then V.c3, V.c4.
const DECK = [WANO.c1, V.c1, WANO_RED, V.c2, WANO.c7, V.c3, V.c4];
const act = (g: ReturnType<typeof mk>) => activate(g, g.find('p1', 'characters', ID), AB);

describe('OP01-041 Kouzuki Momonosuke', () => {
  it('[Activate: Main] (1), rest this Character: look at 5, add up to 1 {Land of Wano} card to your hand, the rest to the bottom', () => {
    const g = mk({ characters: [ID], deck: DECK });
    act(g);
    expect(don(g, 'p1')).toMatchObject({ active: 5, rested: 1 });
    expect(g.card(g.find('p1', 'characters', ID)).rested).toBe(true);
    expectDecision(g, 'choose', 'p1');
    expect(canPick(g, g.find('p1', 'deck', WANO.c1))).toBe(true);
    expect(canPick(g, g.find('p1', 'deck', WANO.c7))).toBe(true);
    expect(canPick(g, g.find('p1', 'deck', V.c1))).toBe(false);
    pick(g, [g.find('p1', 'deck', WANO.c7)]);
    finishOrder(g);
    expect(hand(g, 'p1')).toEqual([WANO.c7]);
    const deck = cardsOf(g, 'p1', 'deck');
    expect(deck).toHaveLength(6);
    expect(deck.slice(0, 2)).toEqual([V.c3, V.c4]);
  });

  it('QA-OP01 Q28: any color: a non-green {Land of Wano} card can be taken', () => {
    const g = mk({ characters: [ID], deck: DECK });
    act(g);
    expect(canPick(g, g.find('p1', 'deck', WANO_RED))).toBe(true);
    pick(g, [g.find('p1', 'deck', WANO_RED)]);
    finishOrder(g);
    expect(hand(g, 'p1')).toEqual([WANO_RED]);
  });

  it('QA-OP01 Q29: with nothing taken all 5 go to the bottom; with none to take the choice is asked at max 0', () => {
    const g = mk({ characters: [ID], deck: DECK });
    act(g);
    none(g);
    finishOrder(g);
    expect(hand(g, 'p1')).toEqual([]);
    expect(cardsOf(g, 'p1', 'deck').slice(0, 2)).toEqual([V.c3, V.c4]);
    const h = mk({ characters: [ID], deck: [V.c1, V.c2, V.c3, V.c4, V.c5, WANO.c1] });
    act(h);
    expect(dec(h)).toMatchObject({ kind: 'choose', max: 0 });
  });

  it('a {Land of Wano} card past the fifth is not offered; an {The Akazaya Nine} {Land of Wano} Character is', () => {
    const g = mk({ characters: [ID], deck: [AKAZAYA.c5, V.c1, V.c2, V.c3, V.c4, WANO.c1] });
    act(g);
    expect(canPick(g, g.find('p1', 'deck', AKAZAYA.c5))).toBe(true);
    expect(canPick(g, g.find('p1', 'deck', WANO.c1))).toBe(false);
  });

  it('QA-OP01 Q27: can be activated the turn it is played (no Leader condition)', () => {
    const g = mk({ hand: [ID], deck: DECK });
    play(g, ID);
    expect(offeredAb(g, g.find('p1', 'characters', ID), AB)).toBe(true);
  });

  it('is not offered with no active DON!! card to rest, or while Momonosuke is rested', () => {
    const noDon = mk({ characters: [ID], deck: DECK, costArea: { active: 0, rested: 3 } });
    expect(offeredAb(noDon, noDon.find('p1', 'characters', ID), AB)).toBe(false);
    const tired = mk({ characters: [restedCard(ID)], deck: DECK });
    expect(offeredAb(tired, tired.find('p1', 'characters', ID), AB)).toBe(false);
  });
});
