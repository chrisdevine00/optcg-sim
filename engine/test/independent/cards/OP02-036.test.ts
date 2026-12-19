/**
 * OP02-036 Nami (Green Character, cost 3, 5000, {FILM}/{Straw Hat Crew}).
 * "[On Play]/[When Attacking] (1) (You may rest the specified number of DON!! cards in your cost
 * area.): Look at 3 cards from the top of your deck; reveal up to 1 "FILM" type card other than
 * [Nami] and add it to your hand. Then, place the rest at the bottom of your deck in any order."
 */
import { describe, expect, it } from 'vitest';
import {
  answer,
  at,
  attack,
  choose,
  chooseNone,
  decision,
  don,
  GR,
  hasEvent,
  kind,
  N,
  offeredIds,
  orderAll,
  payCostDon,
  playFromHand,
  pos,
  WB2,
} from './helpers-op02-ind-g2.ts';
import type { TestGame } from '../../fixtures/index.ts';

const NAMI = 'OP02-036';
const FILM = WB2.sunny1; // P-015 Sunny-Kun {FILM}/{Straw Hat Crew}
const deckIds = (g: TestGame) => g.zone('p1', 'deck').map((c) => c.card);

/** Accept the optional (1) cost and pay it. */
function payOne(g: TestGame) {
  if (kind(g) === 'optional') answer(g, true);
  if (kind(g) === 'choose' && decision(g)?.purpose === 'cost') payCostDon(g, 1);
}
/** Play Nami with `deck` on top and pay the cost. */
function played(deck: string[], extra: object = {}) {
  const g = pos({ hand: [NAMI], deck, ...extra }, {});
  playFromHand(g, NAMI);
  payOne(g);
  return g;
}

describe('OP02-036 Nami', () => {
  it('[On Play]: pay 1, look at 3, add a {FILM} card to hand; the other 2 go to the bottom and the 4th card is now on top', () => {
    const g = played([N.c1, FILM, N.c2, N.c3, N.c4]);
    expect(offeredIds(g)).toEqual([FILM]);
    choose(g, [at(g, 'p1', 'deck', FILM)]);
    orderAll(g);
    expect(g.zone('p1', 'hand').map((c) => c.card)).toEqual([FILM]);
    const d = deckIds(g);
    expect(d).toHaveLength(4);
    expect(d[0]).toBe(N.c3);
    expect(d.slice(1).sort()).toEqual([N.c1, N.c2, N.c4].sort());
    expect(don(g, 'p1')).toEqual({ active: 6, rested: 4 }); // 3 for Nami + 1 for the effect
  });

  it('"other than [Nami]": another [Nami] is not offered', () => {
    const g = played([NAMI, FILM, N.c2, N.c3]);
    expect(offeredIds(g)).toEqual([FILM]);
  });

  it('only {FILM} type cards: other cards, even Straw Hat Crew only, are not offered', () => {
    const g = played([N.c1, GR.shcOnly1, GR.usopp3, N.c3]);
    expect(offeredIds(g)).toEqual([GR.usopp3]);
  });

  it('"FILM type card" is any card type: a {FILM} Event can be taken', () => {
    const g = played([N.c1, GR.filmEvent, N.c2, N.c3]);
    expect(offeredIds(g)).toEqual([GR.filmEvent]);
    choose(g, [at(g, 'p1', 'deck', GR.filmEvent)]);
    orderAll(g);
    expect(g.zone('p1', 'hand').map((c) => c.card)).toEqual([GR.filmEvent]);
  });

  it('the taken card is revealed', () => {
    const g = played([FILM, N.c1, N.c2, N.c3]);
    choose(g, [at(g, 'p1', 'deck', FILM)]);
    orderAll(g);
    expect(hasEvent(g, 'CardRevealed', { card: FILM })).toBe(true);
  });

  it('only the top 3 are looked at: a {FILM} 4th card is not offered', () => {
    const g = played([N.c1, N.c2, N.c3, FILM]);
    if (kind(g) === 'choose') {
      expect(offeredIds(g)).not.toContain(FILM);
      chooseNone(g);
    }
    orderAll(g);
    expect(deckIds(g)[0]).toBe(FILM);
    expect(g.zone('p1', 'hand')).toHaveLength(0);
  });

  it('"up to 1": takes one of two {FILM} cards only; may also take none', () => {
    const g = played([FILM, GR.usopp3, N.c1, N.c2]);
    choose(g, [at(g, 'p1', 'deck', FILM)]);
    orderAll(g);
    expect(g.zone('p1', 'hand')).toHaveLength(1);
    const g2 = played([FILM, GR.usopp3, N.c1, N.c2]);
    chooseNone(g2);
    orderAll(g2);
    expect(g2.zone('p1', 'hand')).toHaveLength(0);
    expect(deckIds(g2)).toHaveLength(4);
  });

  it('declining the (1) cost: nothing is looked at, the deck is untouched and no extra DON!! is rested', () => {
    const g = pos({ hand: [NAMI], deck: [FILM, N.c1, N.c2, N.c3] }, {});
    playFromHand(g, NAMI);
    expect(kind(g)).toBe('optional');
    answer(g, false);
    expect(deckIds(g)).toEqual([FILM, N.c1, N.c2, N.c3]);
    expect(don(g, 'p1')).toEqual({ active: 7, rested: 3 });
  });

  it('with no DON!! left after paying the card cost (3 active), the effect cannot be paid and nothing happens', () => {
    const g = pos(
      { hand: [NAMI], deck: [FILM, N.c1, N.c2, N.c3], costArea: { active: 3, rested: 7 } },
      {},
    );
    playFromHand(g, NAMI);
    if (kind(g) === 'optional') answer(g, true);
    expect(g.zone('p1', 'hand')).toHaveLength(0);
    expect(deckIds(g)[0]).toBe(FILM);
  });

  it('[When Attacking]: pays 1 and runs the same search', () => {
    const g = pos({ characters: [NAMI], deck: [N.c1, FILM, N.c2, N.c3] }, {});
    attack(g, at(g, 'p1', 'characters', NAMI), g.leader('p2'));
    payOne(g);
    expect(offeredIds(g)).toEqual([FILM]);
    choose(g, [at(g, 'p1', 'deck', FILM)]);
    orderAll(g);
    expect(g.zone('p1', 'hand').map((c) => c.card)).toEqual([FILM]);
    expect(don(g, 'p1')).toEqual({ active: 9, rested: 1 });
  });

  it('[When Attacking]: declining the cost leaves the deck alone', () => {
    const g = pos({ characters: [NAMI], deck: [FILM, N.c1, N.c2, N.c3] }, {});
    attack(g, at(g, 'p1', 'characters', NAMI), g.leader('p2'));
    expect(kind(g)).toBe('optional');
    answer(g, false);
    expect(deckIds(g)).toEqual([FILM, N.c1, N.c2, N.c3]);
  });
});
