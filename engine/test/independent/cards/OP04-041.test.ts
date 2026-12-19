/**
 * OP04-041 Apis (Blue Character, cost 1, 0 power, Counter +2000, <Wisdom>, {East Blue}).
 * "[On Play] You may trash 2 cards from your hand: Look at 5 cards from the top of your deck;
 * reveal up to 1 [East Blue] type card and add it to your hand. Then, place the rest at the bottom
 * of your deck in any order."
 */
import { describe, expect, it } from 'vitest';
import {
  accept,
  at,
  choose,
  chooseNone,
  decline,
  decision,
  kind,
  offeredIds,
  orderAll,
  payWith,
  playFromHand,
  pos,
  S,
  canUse,
  skipUnusable,
} from './helpers-op04-ind-g2.ts';

const A = 'OP04-041';
const ERIC = 'OP04-022'; // {East Blue}
const MASTER = 'OP04-027'; // {Former Navy}/{East Blue}
const DELL = 'OP04-029'; // {Donquixote Pirates}, not East Blue

function start(deck: string[], hand: string[] = [S.c1, S.c2]) {
  const g = pos({ hand: [A, ...hand], deck }, {});
  playFromHand(g, A);
  return g;
}
const deckIds = (g: ReturnType<typeof start>) => g.zone('p1', 'deck').map((c) => c.card);

describe('OP04-041 Apis', () => {
  it('"You may": asked on play; accepting trashes the 2 chosen cards from hand', () => {
    const g = start([ERIC, S.c3, S.c4, S.c5, S.c6, S.c7], [S.c1, S.c2, S.c3]);
    expect(kind(g)).toBe('optional');
    accept(g);
    payWith(g, [at(g, 'p1', 'hand', S.c1), at(g, 'p1', 'hand', S.c3)]);
    expect(
      g
        .zone('p1', 'trash')
        .map((c) => c.card)
        .sort(),
    ).toEqual([S.c1, S.c3].sort());
    expect(g.zone('p1', 'hand').map((c) => c.card)).toEqual([S.c2]);
  });

  it('adds the chosen {East Blue} card from the top 5 to hand and puts the other 4 at the bottom', () => {
    const g = start([S.c3, ERIC, S.c4, S.c5, S.c6, S.c7]);
    accept(g);
    payWith(g, [at(g, 'p1', 'hand', S.c1), at(g, 'p1', 'hand', S.c2)]);
    expect(offeredIds(g)).toEqual([ERIC]);
    choose(g, [at(g, 'p1', 'deck', ERIC)]);
    orderAll(g);
    expect(g.zone('p1', 'hand').map((c) => c.card)).toEqual([ERIC]);
    expect(deckIds(g)[0]).toBe(S.c7); // the 6th card, never looked at
    expect(deckIds(g).slice(1).sort()).toEqual([S.c3, S.c4, S.c5, S.c6].sort());
  });

  it('declining: nothing is trashed, nothing is looked at', () => {
    const g = start([ERIC, S.c3, S.c4, S.c5, S.c6]);
    decline(g);
    expect(g.zone('p1', 'hand')).toHaveLength(2);
    expect(g.zone('p1', 'trash')).toHaveLength(0);
    expect(deckIds(g)).toHaveLength(5);
    expect(decision(g)?.kind).toBe('main');
  });

  it('only {East Blue} cards are offered: a {Donquixote Pirates} card is not', () => {
    const g = start([DELL, ERIC, MASTER, S.c3, S.c4, S.c5]);
    accept(g);
    payWith(g, [at(g, 'p1', 'hand', S.c1), at(g, 'p1', 'hand', S.c2)]);
    expect(offeredIds(g)).toEqual([ERIC, MASTER].sort());
  });

  it('"up to 1": takes at most one of two {East Blue} cards', () => {
    const g = start([ERIC, MASTER, S.c3, S.c4, S.c5, S.c6]);
    accept(g);
    payWith(g, [at(g, 'p1', 'hand', S.c1), at(g, 'p1', 'hand', S.c2)]);
    choose(g, [at(g, 'p1', 'deck', MASTER)]);
    orderAll(g);
    expect(g.zone('p1', 'hand').map((c) => c.card)).toEqual([MASTER]);
    expect(deckIds(g)).toHaveLength(5);
  });

  it('"up to 1": may take nothing; the whole 5 go to the bottom', () => {
    const g = start([ERIC, S.c3, S.c4, S.c5, S.c6, S.c7]);
    accept(g);
    payWith(g, [at(g, 'p1', 'hand', S.c1), at(g, 'p1', 'hand', S.c2)]);
    chooseNone(g);
    orderAll(g);
    expect(g.zone('p1', 'hand')).toHaveLength(0);
    expect(deckIds(g)).toHaveLength(6);
    expect(deckIds(g)[0]).toBe(S.c7);
    expect(deckIds(g)).toContain(ERIC);
  });

  it('only the top 5 are looked at: an {East Blue} 6th card is not offered', () => {
    const g = start([S.c3, S.c4, S.c5, S.c6, S.c7, ERIC]);
    accept(g);
    payWith(g, [at(g, 'p1', 'hand', S.c1), at(g, 'p1', 'hand', S.c2)]);
    if (kind(g) === 'choose') {
      expect(offeredIds(g)).not.toContain(ERIC);
      chooseNone(g);
    }
    orderAll(g);
    expect(g.zone('p1', 'hand')).toHaveLength(0);
    expect(deckIds(g)[0]).toBe(ERIC);
  });

  it('cost is 2 cards: with only 1 other card in hand it cannot be paid', () => {
    const g = pos({ hand: [A, S.c1], deck: [ERIC, S.c3, S.c4, S.c5, S.c6] }, {});
    playFromHand(g, A);
    skipUnusable(g, 'p1');
    expect(canUse(g)).toBe(false);
    expect(g.zone('p1', 'hand')).toHaveLength(1);
    expect(g.zone('p1', 'trash')).toHaveLength(0);
  });
});
