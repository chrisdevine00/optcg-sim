/**
 * EB01-009 Just Shut Up and Come with Us!!!! (Event, Red, cost 1, {Straw Hat Crew}/{Drum Kingdom}).
 *
 * Card text (cards/data):
 *   "[Counter] Look at 5 cards from the top of your deck and play up to 1 [Animal] type Character
 *    card with a cost of 3 or less. Then, place the rest at the bottom of your deck in any order."
 */
import { describe, expect, it } from 'vitest';
import {
  attack,
  C,
  canUseEventCounter,
  choiceCards,
  choose,
  chooseNone,
  don,
  kind,
  LD,
  offeredCards,
  passBlock,
  settleOrder,
  side,
  theirTurn,
  times,
  T,
  useEventCounter,
} from './helpers-eb01-ind-g1.ts';

const ME = 'EB01-009';

/** Top 5 of p1's deck: Blugori (Animal, 1), Sphinx (Animal, 4), Mohji (no type, 1), Humandrill (Animal, 3), Gordon (FILM, 1). */
const TOP5 = [T.animal1, T.animalImpel4, C.mohji, T.animal3, C.gordon];
const REST = times(8, C.sunny);

function counterStep(top: string[] = TOP5) {
  const g = theirTurn(
    side(LD.luffy, C.gordon, {
      hand: [ME],
      deck: [...top, ...REST],
      costArea: { active: 3, rested: 0 },
    }),
    side(LD.kaido, C.mohji, { characters: [C.c4] }),
  );
  attack(g, g.find('p2', 'characters', C.c4), g.leader('p1'));
  passBlock(g);
  return g;
}

describe('EB01-009 Just Shut Up and Come with Us!!!!', () => {
  it('usable as a [Counter] for 1 DON!!', () => {
    const g = counterStep();
    expect(kind(g)).toBe('counter');
    expect(canUseEventCounter(g, g.find('p1', 'hand', ME))).toBe(true);
  });

  it('offers only [Animal] Characters with cost 3 or less among the top 5 (not Sphinx cost 4, not non-Animals)', () => {
    const g = counterStep();
    useEventCounter(g, g.find('p1', 'hand', ME));
    expect(kind(g)).toBe('choose');
    expect(offeredCards(g)).toEqual([T.animal1, T.animal3].sort());
  });

  it('plays the chosen Animal Character onto the field, active', () => {
    const g = counterStep();
    useEventCounter(g, g.find('p1', 'hand', ME));
    choose(g, [g.find('p1', 'deck', T.animal3)]);
    settleOrder(g);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([T.animal3]);
    expect(g.card(g.find('p1', 'characters', T.animal3)).rested).toBe(false);
  });

  it('the played Character costs no DON!!: only the Event cost of 1 is paid', () => {
    const g = counterStep();
    useEventCounter(g, g.find('p1', 'hand', ME));
    choose(g, [g.find('p1', 'deck', T.animal3)]);
    settleOrder(g);
    expect(don(g, 'p1')).toMatchObject({ active: 2, rested: 1 });
  });

  it('the other 4 looked-at cards go to the bottom of the deck; the deck keeps 12 cards and the 6th card is on top', () => {
    const g = counterStep();
    useEventCounter(g, g.find('p1', 'hand', ME));
    choose(g, [g.find('p1', 'deck', T.animal1)]);
    settleOrder(g);
    const deck = g.zone('p1', 'deck').map((c) => c.card);
    expect(deck).toHaveLength(12);
    expect(deck.slice(0, 8)).toEqual(REST);
    expect(deck.slice(8).sort()).toEqual([T.animalImpel4, C.mohji, T.animal3, C.gordon].sort());
  });

  it('"up to 1": may play nothing; all 5 cards go to the bottom', () => {
    const g = counterStep();
    useEventCounter(g, g.find('p1', 'hand', ME));
    chooseNone(g);
    settleOrder(g);
    expect(g.zone('p1', 'characters')).toHaveLength(0);
    const deck = g.zone('p1', 'deck').map((c) => c.card);
    expect(deck).toHaveLength(13);
    expect(deck.slice(0, 8)).toEqual(REST);
  });

  it('only the top 5 are looked at: an Animal in 6th place is not offered', () => {
    const g = counterStep([C.mohji, C.mohji, C.mohji, C.mohji, C.mohji, T.animal1]);
    useEventCounter(g, g.find('p1', 'hand', ME));
    expect(offeredCards(g)).toEqual([]);
    void choiceCards;
  });

  it('no [Animal] with cost 3 or less in the top 5: nothing to play, the 5 cards still go to the bottom', () => {
    const g = counterStep([T.animalImpel4, C.mohji, C.gordon, C.mohji, C.gordon]);
    useEventCounter(g, g.find('p1', 'hand', ME));
    if (kind(g) === 'choose') chooseNone(g);
    settleOrder(g);
    expect(g.zone('p1', 'characters')).toHaveLength(0);
    const deck = g.zone('p1', 'deck').map((c) => c.card);
    expect(deck.slice(0, 8)).toEqual(REST);
  });

  it('the Event is trashed after use', () => {
    const g = counterStep();
    useEventCounter(g, g.find('p1', 'hand', ME));
    chooseNone(g);
    settleOrder(g);
    expect(g.zone('p1', 'trash').map((c) => c.card)).toEqual([ME]);
  });
});
