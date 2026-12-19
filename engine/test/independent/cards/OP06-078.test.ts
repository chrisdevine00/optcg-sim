/**
 * OP06-078 GERMA 66 (Event, Purple, cost 1, {The Vinsmoke Family}/{GERMA 66}).
 *
 * Card text: "[Main] Look at 5 cards from the top of your deck; reveal up to 1 card with a type
 * including "GERMA" other than [GERMA 66] and add it to your hand. Then, place the rest at the
 * bottom of your deck in any order.
 * [Trigger] Draw 1 card."
 *
 * Rules: "type including GERMA" is a substring match on the type (CR 2-4-3: {GERMA 66} and
 * {Kingdom of GERMA} both qualify); "other than [GERMA 66]" excludes cards NAMED GERMA 66 (this card
 * and EB02-039); "up to 1" (may add none); only the top 5 are looked at; the rest go to the bottom.
 */
import { describe, expect, it } from 'vitest';
import {
  activateTrigger,
  checkLook,
  deck,
  hand,
  hitLeader,
  kind,
  minus,
  playCard,
  reachablePickSets,
  start,
  startTheirs,
  tail,
  trash,
  V,
} from './helpers-op06-ind-g3.ts';

const ID = 'OP06-078';
const NIJI = 'OP06-064'; // {GERMA 66}, name Vinsmoke Niji
const COSETTE = 'OP06-072'; // {Kingdom of GERMA}
const CLONE = 'OP10-064'; // {Kingdom of GERMA}
const OTHER_GERMA66 = 'EB02-039'; // an Event NAMED [GERMA 66]
const FILL = 'OP02-060'; // Blue vanilla, no GERMA type

const TOP5 = [NIJI, COSETTE, ID, V.c1, CLONE];
const REST = [COSETTE, FILL, FILL, FILL, FILL, FILL, FILL, FILL];

function game(top = TOP5) {
  const g = start({ p1: { hand: [ID], deck: [...top, ...REST] } });
  playCard(g, ID);
  return g;
}

describe('OP06-078 GERMA 66: [Main] look at 5, add up to 1 GERMA card other than [GERMA 66]', () => {
  it('offers the GERMA-type cards of the top 5 except cards named GERMA 66; the pick goes to hand, the rest to the bottom', () => {
    const g = game();
    checkLook(g, { candidates: [NIJI, COSETTE, CLONE], pick: [CLONE] });
    expect(hand(g)).toEqual([CLONE]);
    expect(deck(g)).toHaveLength(12);
    expect(deck(g)[0]).toBe(COSETTE); // the 6th card is now on top
    expect(tail(deck(g), 4)).toEqual(minus(TOP5, [CLONE]).sort());
  });

  it('a card named [GERMA 66] (this Event) is not offered even though its type includes GERMA', () => {
    const g = game([ID, V.c1, V.c1, V.c1, V.c1]);
    checkLook(g, { candidates: [], pick: [] });
    expect(hand(g)).toEqual([]);
  });

  it('the other card named [GERMA 66] (EB02-039) is excluded too', () => {
    const g = game([OTHER_GERMA66, NIJI, V.c1, V.c1, V.c1]);
    checkLook(g, { candidates: [NIJI], pick: [NIJI] });
    expect(hand(g)).toEqual([NIJI]);
  });

  it('a {GERMA 66}-type Character with another name (Vinsmoke Niji) is offered', () => {
    const g = game([NIJI, V.c1, V.c1, V.c1, V.c1]);
    checkLook(g, { candidates: [NIJI], pick: [NIJI] });
    expect(hand(g)).toEqual([NIJI]);
  });

  it('a {Kingdom of GERMA} card is offered (type including "GERMA")', () => {
    const g = game([COSETTE, V.c1, V.c1, V.c1, V.c1]);
    checkLook(g, { candidates: [COSETTE], pick: [COSETTE] });
    expect(hand(g)).toEqual([COSETTE]);
  });

  it('"up to 1": may add nothing; all 5 looked-at cards go to the bottom', () => {
    const g = game();
    checkLook(g, { candidates: [NIJI, COSETTE, CLONE], pick: [] });
    expect(hand(g)).toEqual([]);
    expect(deck(g)).toHaveLength(13);
    expect(tail(deck(g), 5)).toEqual([...TOP5].sort());
  });

  it('adds at most 1 card even though 3 qualify', () => {
    const sets = reachablePickSets(game());
    for (const s of sets) expect(s.split('+').filter(Boolean).length).toBeLessThanOrEqual(1);
    expect(sets.has(NIJI)).toBe(true);
    expect(sets.has(CLONE)).toBe(true);
  });

  it('only the top 5 are looked at: a GERMA card in position 6 is not offered', () => {
    const g = game([V.c1, V.c1, V.c1, V.c1, V.c1]);
    checkLook(g, { candidates: [], pick: [] });
    expect(deck(g)[0]).toBe(COSETTE);
    expect(hand(g)).toEqual([]);
  });

  it('the Event costs 1 and ends in my trash', () => {
    const g = game();
    checkLook(g, { candidates: [NIJI, COSETTE, CLONE], pick: [NIJI] });
    expect(trash(g)).toEqual([ID]);
  });
});

describe('OP06-078 GERMA 66: [Trigger] draw 1 card', () => {
  it('taken as a Life card and activated, it draws 1 card', () => {
    const g = startTheirs({ p1: { life: [ID, V.c1, V.c1], deck: [FILL, V.c3] } });
    hitLeader(g);
    expect(kind(g)).toBe('trigger');
    activateTrigger(g);
    expect(hand(g)).toEqual([FILL]);
    expect(deck(g)).toEqual([V.c3]);
  });
});
