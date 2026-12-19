/**
 * OP04-036 Donquixote Family (Green Event, cost 1, {Donquixote Pirates}).
 * "[Counter] Look at 5 cards from the top of your deck; reveal up to 1 [Donquixote Pirates] type
 * card and add it to your hand. Then, place the rest at the bottom of your deck in any order."
 * "[Trigger] Activate this card's [Counter] effect."
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  at,
  canCounterWith,
  choose,
  chooseNone,
  decision,
  don,
  kind,
  offeredIds,
  orderAll,
  p2AttacksLeader,
  passBlock,
  pos,
  S,
  useCounter,
} from './helpers-op04-ind-g2.ts';

const F = 'OP04-036';
const SUGAR = 'OP04-024'; // {Donquixote Pirates}
const DELL = 'OP04-029'; // {Donquixote Pirates}
const BABY = 'OP04-032'; // {Donquixote Pirates}

/** Counter Step with Family in hand; p1's deck is `deck` (top first). */
function counterStep(deck: string[], p1: object = {}) {
  const g = pos({ hand: [F], deck, ...p1 }, { characters: [S.c5] }, 'p2');
  p2AttacksLeader(g, S.c5);
  passBlock(g);
  return g;
}
const useFamily = (g: ReturnType<typeof counterStep>) =>
  useCounter(g, at(g, 'p1', 'hand', F), g.leader('p1'));
const deckIds = (g: ReturnType<typeof counterStep>) => g.zone('p1', 'deck').map((c) => c.card);

describe('OP04-036 Donquixote Family', () => {
  it('adds the chosen {Donquixote Pirates} card from the top 5 to hand; the other 4 go to the bottom', () => {
    const g = counterStep([S.c1, S.c2, SUGAR, S.c3, S.c4, S.c5, S.c6]);
    useFamily(g);
    expect(offeredIds(g)).toEqual([SUGAR]);
    choose(g, [at(g, 'p1', 'deck', SUGAR)]);
    orderAll(g);
    expect(g.zone('p1', 'hand').map((c) => c.card)).toEqual([SUGAR]);
    const d = deckIds(g);
    expect(d).toHaveLength(6);
    expect(d[0]).toBe(S.c5); // the 6th card was never looked at, it is now on top
    expect(d.slice(1).sort()).toEqual([S.c1, S.c2, S.c3, S.c4, S.c6].sort());
  });

  it('the cards not taken end up AFTER the unlooked cards (at the bottom): 6th and 7th cards stay on top', () => {
    const g = counterStep([S.c1, S.c2, SUGAR, S.c3, S.c4, S.c5, S.c6]);
    useFamily(g);
    choose(g, [at(g, 'p1', 'deck', SUGAR)]);
    orderAll(g);
    expect(deckIds(g).slice(0, 2)).toEqual([S.c5, S.c6]);
    expect(deckIds(g).slice(2).sort()).toEqual([S.c1, S.c2, S.c3, S.c4].sort());
  });

  it('only {Donquixote Pirates} cards can be taken: non-matching cards are not offered', () => {
    const g = counterStep([S.c1, DELL, S.c2, BABY, S.c3, S.c4]);
    useFamily(g);
    expect(offeredIds(g)).toEqual([BABY, DELL].sort());
  });

  it('"up to 1": takes at most one even with two matching cards', () => {
    const g = counterStep([DELL, BABY, S.c1, S.c2, S.c3, S.c4]);
    useFamily(g);
    choose(g, [at(g, 'p1', 'deck', DELL)]);
    orderAll(g);
    expect(g.zone('p1', 'hand')).toHaveLength(1);
    expect(deckIds(g)).toHaveLength(5);
  });

  it('"up to 1": may take nothing; all 5 go to the bottom in any order', () => {
    const g = counterStep([DELL, S.c1, S.c2, S.c3, S.c4, S.c5]);
    useFamily(g);
    chooseNone(g);
    orderAll(g);
    expect(g.zone('p1', 'hand')).toHaveLength(0);
    expect(deckIds(g)).toHaveLength(6);
    expect(deckIds(g)[0]).toBe(S.c5);
    expect(deckIds(g)).toContain(DELL);
  });

  it('only the top 5 are looked at: a matching 6th card is not offered', () => {
    const g = counterStep([S.c1, S.c2, S.c3, S.c4, S.c5, SUGAR]);
    useFamily(g);
    if (kind(g) === 'choose') {
      expect(offeredIds(g)).not.toContain(SUGAR);
      chooseNone(g);
    }
    orderAll(g);
    expect(g.zone('p1', 'hand')).toHaveLength(0);
    expect(deckIds(g)[0]).toBe(SUGAR);
  });

  it('costs 1 DON!!, and cannot be used with none active', () => {
    const g = counterStep([S.c1, S.c2, S.c3, S.c4, S.c5, S.c6]);
    useFamily(g);
    expect(don(g, 'p1')).toEqual({ active: 9, rested: 1 });
    const g2 = counterStep([S.c1], { costArea: { active: 0, rested: 10 } });
    expect(canCounterWith(g2, at(g2, 'p1', 'hand', F))).toBe(false);
  });

  it('Q&A: cannot be activated from hand in the Main Phase', () => {
    const g = pos({ hand: [F] }, {});
    const f = at(g, 'p1', 'hand', F);
    expect(
      g.legal().some((a) => (a.type === 'activate' || a.type === 'playCard') && a.card === f),
    ).toBe(false);
  });

  it('[Trigger]: activates the [Counter] effect when revealed as a Life card', () => {
    const g = pos(
      { life: [F, S.c1, S.c1], deck: [S.c1, DELL, S.c2, S.c3, S.c4, S.c5, S.c6] },
      { characters: [S.c5] },
      'p2',
    );
    p2AttacksLeader(g, S.c5);
    passBlock(g);
    act(g, { type: 'endCounter' });
    expect(kind(g)).toBe('trigger');
    act(g, { type: 'trigger', activate: true });
    expect(offeredIds(g)).toEqual([DELL]);
    choose(g, [at(g, 'p1', 'deck', DELL)]);
    orderAll(g);
    expect(g.zone('p1', 'hand').map((c) => c.card)).toEqual([DELL]);
    expect(decision(g)?.kind).not.toBe('order');
  });
});
