/**
 * EB01-019 Off-White (Event, Green, cost 2, {Donquixote Pirates}/{The Seven Warlords of the Sea}).
 *
 * Card text (cards/data):
 *   "[Counter] Up to 1 of your Leader or Character cards gains +4000 power during this battle.
 *    Then, look at 3 cards from the top of your deck; reveal up to 1 [Donquixote Pirates] type
 *    Character card and add it to your hand. Then, place the rest at the bottom of your deck in
 *    any order."
 */
import { describe, expect, it } from 'vitest';
import {
  attack,
  C,
  canUseEventCounter,
  choose,
  chooseNone,
  don,
  endBattle,
  inst,
  kind,
  LD,
  offeredCards,
  passBlock,
  passCounter,
  settleOrder,
  side,
  T,
  theirTurn,
  times,
  useEventCounter,
} from './helpers-eb01-ind-g1.ts';

const ME = 'EB01-019';
const FILLER = C.sunny;

/** p2's 6000 Hajrudin attacks p1's Leader; p1 holds Off-White, a Character and 2 active DON!!. */
function counterStep(top: string[], chars: string[] = [C.c3]) {
  const g = theirTurn(
    side(LD.kid, C.gordon, {
      hand: [ME],
      characters: chars,
      deck: [...top, ...times(10, FILLER)],
      costArea: { active: 2, rested: 0 },
    }),
    side(LD.kaido, C.mohji, { characters: [C.c4] }),
  );
  attack(g, inst(g, 'p2', 'characters', C.c4), g.leader('p1'));
  passBlock(g);
  return g;
}

/** Use the Event and boost the Leader; leaves the game at the deck-search decision. */
function useAndBoostLeader(g: ReturnType<typeof counterStep>) {
  useEventCounter(g, g.find('p1', 'hand', ME));
  choose(g, [g.leader('p1')]);
}

describe('EB01-019 Off-White: +4000 this battle', () => {
  it('the Leader gets +4000 (5000 -> 9000) and beats a 6000 attacker: no damage', () => {
    const g = counterStep([C.mohji, C.mohji, C.mohji]);
    useAndBoostLeader(g);
    if (kind(g) === 'choose') chooseNone(g);
    settleOrder(g);
    expect(g.power(g.leader('p1'))).toBe(9000);
    endBattle(g);
    expect(g.life('p1')).toBe(4);
  });

  it('a Character may get the boost instead (Leader or Character are both targets)', () => {
    const g = counterStep([C.mohji, C.mohji, C.mohji]);
    useEventCounter(g, g.find('p1', 'hand', ME));
    choose(g, [inst(g, 'p1', 'characters', C.c3)]);
    expect(g.power(inst(g, 'p1', 'characters', C.c3))).toBe(9000);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('"during this battle": the boost is gone after the battle', () => {
    const g = counterStep([C.mohji, C.mohji, C.mohji]);
    useAndBoostLeader(g);
    if (kind(g) === 'choose') chooseNone(g);
    settleOrder(g);
    passCounter(g);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('costs 2 DON!!', () => {
    const g = counterStep([C.mohji, C.mohji, C.mohji]);
    useAndBoostLeader(g);
    expect(don(g, 'p1')).toMatchObject({ active: 0, rested: 2 });
  });
});

describe('EB01-019 Off-White: look at 3, add a [Donquixote Pirates] Character', () => {
  it('only [Donquixote Pirates] Characters among the top 3 are offered', () => {
    const g = counterStep([C.mohji, T.donq3, C.c3]);
    useAndBoostLeader(g);
    expect(offeredCards(g)).toEqual([T.donq3]);
  });

  it('the chosen card is revealed and added to hand; the other 2 go to the bottom', () => {
    const g = counterStep([C.mohji, T.donq3, C.c3]);
    useAndBoostLeader(g);
    choose(g, [g.find('p1', 'deck', T.donq3)]);
    settleOrder(g);
    expect(g.zone('p1', 'hand').map((c) => c.card)).toEqual([T.donq3]);
    const deck = g.zone('p1', 'deck').map((c) => c.card);
    expect(deck).toHaveLength(12);
    expect(deck.slice(0, 10)).toEqual(times(10, FILLER));
    expect(deck.slice(10).sort()).toEqual([C.c3, C.mohji].sort());
  });

  it('"up to 1": may take nothing, all 3 go to the bottom', () => {
    const g = counterStep([T.donq3, T.donq3b, C.mohji]);
    useAndBoostLeader(g);
    chooseNone(g);
    settleOrder(g);
    expect(g.zone('p1', 'hand')).toHaveLength(0);
    expect(g.zone('p1', 'deck')).toHaveLength(13);
  });

  it('only the top 3 are looked at: a [Donquixote Pirates] in 4th place is not offered', () => {
    const g = counterStep([C.mohji, C.mohji, C.mohji, T.donq3]);
    useAndBoostLeader(g);
    expect(offeredCards(g)).toEqual([]);
  });

  it('only one card can be taken even when two qualify', () => {
    const g = counterStep([T.donq3, T.donq3b, C.mohji]);
    useAndBoostLeader(g);
    expect(offeredCards(g)).toEqual([T.donq3, T.donq3b].sort());
    choose(g, [g.find('p1', 'deck', T.donq3b)]);
    settleOrder(g);
    expect(g.zone('p1', 'hand').map((c) => c.card)).toEqual([T.donq3b]);
  });

  it('is usable as a Counter only in the Counter Step', () => {
    const g = theirTurn(
      side(LD.kid, C.gordon, { hand: [ME], costArea: { active: 2, rested: 0 } }),
      side(LD.kaido, C.mohji),
    );
    expect(canUseEventCounter(g, g.find('p1', 'hand', ME))).toBe(false);
    void attack;
  });
});
