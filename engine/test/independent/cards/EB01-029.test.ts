/**
 * EB01-029 Sorry. I'm a Goner. (Event, Blue, cost 1, {Straw Hat Crew}/{East Blue}).
 *
 * Card text (cards/data):
 *   "[Counter] Reveal 1 card from the top of your deck. If the revealed card has a cost of 4 or
 *    more, return up to 1 of your Characters to the owner's hand. Then, place the revealed card
 *    at the bottom of your deck.
 *    [Trigger] Return up to 1 Character with a cost of 8 or less to the owner's hand."
 *
 * Q&A Q12: if the revealed card has a cost of 3 or less, the revealed card is returned face-down
 * to the TOP of the deck (the placing at the bottom belongs to the "4 or more" branch).
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  attack,
  C,
  canUseEventCounter,
  choose,
  chooseNone,
  don,
  inst,
  kind,
  LD,
  offeredCards,
  passBlock,
  settleOrder,
  side,
  theirTurn,
  times,
  useEventCounter,
} from './helpers-eb01-ind-g1.ts';

const ME = 'EB01-029';
const REST = times(6, C.sunny);

function counterStep(top: string, mine: string[] = [C.c3]) {
  const g = theirTurn(
    side(LD.croc, C.gordon, {
      hand: [ME],
      characters: mine,
      deck: [top, ...REST],
      costArea: { active: 3, rested: 0 },
    }),
    side(LD.kaido, C.mohji, { characters: [C.c4] }),
  );
  attack(g, inst(g, 'p2', 'characters', C.c4), g.leader('p1'));
  passBlock(g);
  return g;
}

describe('EB01-029 Sorry. I am a Goner. [Counter]', () => {
  it('revealed card cost 4: I may return one of my Characters to hand; the revealed card goes to the bottom', () => {
    const g = counterStep(C.c4);
    useEventCounter(g, g.find('p1', 'hand', ME));
    expect(kind(g)).toBe('choose');
    choose(g, [inst(g, 'p1', 'characters', C.c3)]);
    settleOrder(g);
    expect(g.zone('p1', 'hand').map((c) => c.card)).toEqual([C.c3]);
    expect(g.zone('p1', 'characters')).toHaveLength(0);
    const deck = g.zone('p1', 'deck').map((c) => c.card);
    expect(deck).toEqual([...REST, C.c4]);
  });

  it('revealed card cost 7 (well above 4): same branch', () => {
    const g = counterStep(C.c7);
    useEventCounter(g, g.find('p1', 'hand', ME));
    choose(g, [inst(g, 'p1', 'characters', C.c3)]);
    settleOrder(g);
    expect(g.zone('p1', 'hand').map((c) => c.card)).toEqual([C.c3]);
  });

  it('"up to 1": with a cost-4 reveal I may return nothing; the revealed card still goes to the bottom', () => {
    const g = counterStep(C.c4);
    useEventCounter(g, g.find('p1', 'hand', ME));
    chooseNone(g);
    settleOrder(g);
    expect(g.zone('p1', 'characters')).toHaveLength(1);
    const deck = g.zone('p1', 'deck').map((c) => c.card);
    expect(deck[deck.length - 1]).toBe(C.c4);
    expect(deck).toHaveLength(7);
  });

  it('revealed card cost 3 (just below 4): no Character is returned', () => {
    const g = counterStep(C.c3);
    useEventCounter(g, g.find('p1', 'hand', ME));
    expect(g.zone('p1', 'characters')).toHaveLength(1);
    expect(g.zone('p1', 'hand')).toHaveLength(0);
  });

  it('Q12: revealed card cost 3 or less goes back face-down on TOP of the deck', () => {
    const g = counterStep(C.c3);
    useEventCounter(g, g.find('p1', 'hand', ME));
    settleOrder(g);
    const deck = g.zone('p1', 'deck').map((c) => c.card);
    expect(deck).toEqual([C.c3, ...REST]);
  });

  it('Q12: cost 1 reveal behaves the same (top of the deck, nothing returned)', () => {
    const g = counterStep(C.mohji);
    useEventCounter(g, g.find('p1', 'hand', ME));
    settleOrder(g);
    expect(g.zone('p1', 'deck').map((c) => c.card)[0]).toBe(C.mohji);
    expect(g.zone('p1', 'characters')).toHaveLength(1);
  });

  it('costs 1 DON!! and the Event is trashed', () => {
    const g = counterStep(C.c3);
    useEventCounter(g, g.find('p1', 'hand', ME));
    settleOrder(g);
    expect(don(g, 'p1')).toMatchObject({ active: 2, rested: 1 });
    expect(g.zone('p1', 'trash').map((c) => c.card)).toEqual([ME]);
  });

  it('is only usable in the Counter Step', () => {
    const g = theirTurn(
      side(LD.croc, C.gordon, { hand: [ME], costArea: { active: 3, rested: 0 } }),
      side(LD.kaido, C.mohji),
    );
    expect(canUseEventCounter(g, g.find('p1', 'hand', ME))).toBe(false);
  });
});

describe('EB01-029 [Trigger]: return up to 1 Character with cost 8 or less to the owner hand', () => {
  function triggered(mine: string[], opp: string[]) {
    const g = theirTurn(
      side(LD.croc, C.gordon, { life: [ME, ...times(3, C.gordon)], characters: mine }),
      side(LD.kaido, C.mohji, { characters: opp }),
    );
    attack(g, g.leader('p2'), g.leader('p1'));
    passBlock(g);
    act(g, { type: 'endCounter' });
    act(g, { type: 'trigger', activate: true });
    return g;
  }

  it('cost 8 is the limit (Shiki 8 offered), cost 10 is not', () => {
    const g = triggered([C.c3], [C.c8, C.c10]);
    expect(offeredCards(g)).toEqual([C.c3, C.c8].sort());
  });

  it("returns the opponent's Character to the opponent's hand", () => {
    const g = triggered([], [C.c8, C.c10]);
    choose(g, [inst(g, 'p2', 'characters', C.c8)]);
    expect(g.zone('p2', 'hand').map((c) => c.card)).toEqual([C.c8]);
  });

  it('my own Character may be chosen and goes to my hand', () => {
    const g = triggered([C.c3], [C.c8]);
    choose(g, [inst(g, 'p1', 'characters', C.c3)]);
    expect(g.zone('p1', 'hand').map((c) => c.card)).toContain(C.c3);
  });

  it('"up to 1": may return nothing', () => {
    const g = triggered([], [C.c8]);
    chooseNone(g);
    expect(g.zone('p2', 'characters')).toHaveLength(1);
  });
});
