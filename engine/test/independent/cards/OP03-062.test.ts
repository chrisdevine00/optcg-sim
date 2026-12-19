/**
 * OP03-062 Kokoro (Purple Character, cost 1, 2000, Counter +1000, {Water Seven}/{Merfolk}).
 * "[On Play] Look at 5 cards from the top of your deck; reveal up to 1 [Water Seven] type card other
 * than [Kokoro] and add it to your hand. Then, place the rest at the bottom of your deck in any order."
 */
import { describe, expect, it } from 'vitest';
import {
  canFinish,
  choiceCards,
  choose,
  chooseNone,
  choices,
  deckIds,
  fillN,
  handIds,
  kind,
  mine,
  playCard,
  settleOrder,
  SC,
  trashIds,
} from './helpers-op03-ind-g3.ts';

const ME = 'OP03-062';
const LUFFY_WS = 'OP03-070'; // Monkey.D.Luffy: Purple, cost 6, 7000, {Straw Hat Crew}/{Water Seven}
const fill = SC.purpleFill;
// top 5: Kiwi & Mozu (Water Seven), Kokoro (Water Seven but excluded), Komachiyo, Sai, Marco; the 6th is a Water Seven card
const deck = [SC.ws2, ME, SC.c1, SC.c2, SC.c3, LUFFY_WS, ...fillN(fill, 9)];
const game = (d: string[] = deck) => mine({ hand: [ME], deck: d });

describe('OP03-062 Kokoro', () => {
  it('only a [Water Seven] card other than [Kokoro] among the top 5 is offered', () => {
    const g = game();
    playCard(g, ME);
    expect(kind(g)).toBe('choose');
    expect(choiceCards(g)).toEqual([SC.ws2]);
  });

  it('adding it: the Water Seven card goes to my hand and the other 4 go to the bottom of the deck', () => {
    const g = game();
    playCard(g, ME);
    choose(g, [choices(g)[0]!]);
    settleOrder(g);
    expect(handIds(g)).toEqual([SC.ws2]);
    expect(deckIds(g)).toHaveLength(14);
    expect(deckIds(g).slice(-4).sort()).toEqual([ME, SC.c1, SC.c2, SC.c3].sort());
  });

  it('only 5 cards are looked at: the Water Seven card in 6th place becomes the top of the deck', () => {
    const g = game();
    playCard(g, ME);
    choose(g, [choices(g)[0]!]);
    settleOrder(g);
    expect(deckIds(g)[0]).toBe(LUFFY_WS);
    expect(handIds(g)).not.toContain(LUFFY_WS);
  });

  it('a second [Water Seven] card within the top 5 is offered too, but "up to 1" adds only one', () => {
    const g = game([SC.ws2, LUFFY_WS, SC.c1, SC.c2, SC.c3, ...fillN(fill, 10)]);
    playCard(g, ME);
    expect(choiceCards(g).sort()).toEqual([LUFFY_WS, SC.ws2].sort());
    choose(g, [choices(g)[0]!]);
    settleOrder(g);
    expect(handIds(g)).toHaveLength(1);
    expect(deckIds(g)).toHaveLength(14);
  });

  it('"up to 1": adding nothing places all 5 looked-at cards at the bottom', () => {
    const g = game();
    playCard(g, ME);
    expect(canFinish(g)).toBe(true);
    chooseNone(g);
    settleOrder(g);
    expect(handIds(g)).toEqual([]);
    expect(deckIds(g)).toHaveLength(15);
    expect(deckIds(g).slice(-5).sort()).toEqual([SC.ws2, ME, SC.c1, SC.c2, SC.c3].sort());
    expect(deckIds(g)[0]).toBe(LUFFY_WS);
  });

  it('another [Kokoro] is not a legal choice even though it has the [Water Seven] type', () => {
    const g = game([ME, ME, SC.c1, SC.c2, SC.c3, ...fillN(fill, 10)]);
    playCard(g, ME);
    if (kind(g) === 'choose') expect(choices(g)).toEqual([]);
    expect(handIds(g)).toEqual([]);
  });

  it('with no [Water Seven] card in the top 5 nothing can be added and all 5 go to the bottom', () => {
    const g = game([SC.c1, SC.c2, SC.c3, SC.c4, SC.c5, ...fillN(fill, 10)]);
    playCard(g, ME);
    if (kind(g) === 'choose') chooseNone(g);
    settleOrder(g);
    expect(handIds(g)).toEqual([]);
    expect(deckIds(g)).toHaveLength(15);
    expect(deckIds(g).slice(-5).sort()).toEqual([SC.c1, SC.c2, SC.c3, SC.c4, SC.c5].sort());
  });

  it('the rest goes to the bottom of the deck, not the trash', () => {
    const g = game();
    playCard(g, ME);
    choose(g, [choices(g)[0]!]);
    settleOrder(g);
    expect(trashIds(g)).toEqual([]);
  });

  it('Kokoro herself stays on the field', () => {
    const g = game();
    playCard(g, ME);
    choose(g, [choices(g)[0]!]);
    settleOrder(g);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([ME]);
  });
});
