/**
 * OP08-080 Queen (Character, Black, cost 1, 2000, Counter +1000, Strike, Animal Kingdom Pirates).
 *
 * Card text: "[On Play] Look at 5 cards from the top of your deck; reveal up to 1 {Animal Kingdom
 * Pirates} type card other than [Queen] and add it to your hand. Then, place the rest at the bottom
 * of your deck in any order."
 */
import { describe, expect, it } from 'vitest';
import { play } from '../helpers.ts';
import { choiceCards, choose, chooseNone, LEAD, myTurn, outcomes, RED, side } from './kit.ts';
import { AK, deckOf, handOf, LD, NO, snap, WB } from './helpers-op08-ind-g3.ts';

const QUEEN = 'OP08-080';

function game(top: string[]) {
  const g = myTurn(
    side(LD.blackLuffy, NO.sterry2, {
      hand: [QUEEN],
      deck: [...top, NO.mohji1, NO.mohji1],
      costArea: { active: 1, rested: 0 },
    }),
    side(LEAD.luffy, RED),
  );
  play(g, g.find('p1', 'hand', QUEEN));
  return g;
}
const inDeck = (g: ReturnType<typeof game>, card: string) =>
  g.zone('p1', 'deck').find((c) => c.card === card)!.instance;

describe('OP08-080 Queen: [On Play] look at 5, add an Animal Kingdom Pirates card other than [Queen]', () => {
  it('happy path: the Animal Kingdom Pirates card among the top 5 goes to the hand', () => {
    const g = game([NO.sai2, AK.ulti4, NO.hajrudin4, NO.sterry2, NO.yamakaji3]);
    choose(g, [inDeck(g, AK.ulti4)]);
    expect(handOf(g)).toEqual([AK.ulti4]);
  });

  it('only Animal Kingdom Pirates cards are offered', () => {
    const g = game([NO.sai2, AK.ulti4, WB.atmos4, AK.maria5, NO.yamakaji3]);
    expect(choiceCards(g).sort()).toEqual([AK.maria5, AK.ulti4].sort());
  });

  it('a card named [Queen] is not offered, even though it is Animal Kingdom Pirates', () => {
    const g = game([AK.queen9, AK.queen1, AK.ulti4, NO.sai2, NO.sterry2]);
    expect(choiceCards(g)).toEqual([AK.ulti4]);
  });

  it('"type includes": a card with several types counts (Babanuki: Animal Kingdom Pirates / SMILE)', () => {
    const g = game([AK.babanuki5, NO.sai2, NO.sterry2, NO.yamakaji3, NO.hajrudin4]);
    expect(choiceCards(g)).toEqual([AK.babanuki5]);
  });

  it('only the top 5 are looked at: an Animal Kingdom Pirates card in 6th place is not offered', () => {
    const g = game([NO.sai2, NO.hajrudin4, NO.sterry2, NO.yamakaji3, NO.tbone3, AK.ulti4]);
    expect(choiceCards(g)).toEqual([]);
  });

  it('"up to 1": at most one card is added; none is allowed', () => {
    const g = game([AK.ulti4, AK.maria5, AK.hawkins7, NO.sai2, NO.sterry2]);
    chooseNone(g);
    expect(handOf(g)).toEqual([]);
  });

  it('the rest go to the bottom of the deck (never the top), the chosen card is not among them', () => {
    const g = game([NO.sai2, AK.ulti4, NO.hajrudin4, NO.sterry2, NO.yamakaji3]);
    choose(g, [inDeck(g, AK.ulti4)]);
    const ends = outcomes(g, 'p1', snap);
    expect(ends.size).toBeGreaterThanOrEqual(1);
    for (const e of ends) {
      const deck = e.split('|')[1]!.split(',');
      expect(deck.slice(0, 2)).toEqual([NO.mohji1, NO.mohji1]);
      expect(deck.slice(2).sort()).toEqual(
        [NO.sai2, NO.hajrudin4, NO.sterry2, NO.yamakaji3].sort(),
      );
    }
  });

  it('"in any order": the remaining 4 cards can end up in more than one order', () => {
    const g = game([NO.sai2, AK.ulti4, NO.hajrudin4, NO.sterry2, NO.yamakaji3]);
    choose(g, [inDeck(g, AK.ulti4)]);
    const orders = outcomes(g, 'p1', (b) => deckOf(b).join(','));
    expect(orders.size).toBeGreaterThan(1);
  });

  it('choosing none: all 5 looked-at cards go to the bottom, the deck keeps its size', () => {
    const g = game([NO.sai2, AK.ulti4, NO.hajrudin4, NO.sterry2, NO.yamakaji3]);
    chooseNone(g);
    const sizes = outcomes(
      g,
      'p1',
      (b) => `${deckOf(b).length}|${deckOf(b).slice(0, 2).join(',')}`,
    );
    expect(sizes).toEqual(new Set([`7|${NO.mohji1},${NO.mohji1}`]));
  });
});
