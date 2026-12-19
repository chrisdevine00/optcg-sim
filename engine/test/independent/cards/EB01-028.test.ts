/**
 * EB01-028 Gum-Gum Champion Rifle (Event, Blue, cost 1, {Straw Hat Crew}/{Impel Down}).
 *
 * Card text (cards/data):
 *   "[Counter] If your Leader has the [Impel Down] type, up to 1 of your Leader or Character
 *    cards gains +2000 power during this battle. Then, your opponent returns 1 of their active
 *    Characters to the owner's hand.
 *    [Trigger] Return up to 1 Character with a cost of 3 or less to the bottom of the owner's deck."
 *
 * Q&A Q10: the opponent of the player who activated the [Counter] chooses which Character returns.
 * Q&A Q11: if my Leader does not have {Impel Down}, the whole effect (including the return) is not used.
 * Scenery: OP02-049 Emporio.Ivankov (Blue, {Revolutionary Army}/{Impel Down}); ST03-001 Crocodile
 * (Blue, no Impel Down).
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  attack,
  C,
  choiceCards,
  choose,
  chooseNone,
  don,
  endBattle,
  inst,
  kind,
  LD,
  offeredCards,
  passBlock,
  side,
  theirTurn,
  times,
  useEventCounter,
  decision,
} from './helpers-eb01-ind-g1.ts';
import { queries } from '@optcg/engine';

const ME = 'EB01-028';

type P = string | { card: string; rested?: boolean };
/** p2 attacks with Hajrudin (6000, rests); p2 also has `oppChars`. p1 holds the Event. */
function counterStep(leader: string, oppChars: P[]) {
  const g = theirTurn(
    side(leader, C.gordon, { hand: [ME], costArea: { active: 3, rested: 0 } }),
    side(LD.kaido, C.mohji, { characters: [C.c4, ...(oppChars as never[])] }),
  );
  attack(g, inst(g, 'p2', 'characters', C.c4), g.leader('p1'));
  passBlock(g);
  return g;
}

/** Use the Event, boost the Leader; leaves the game at p2's decision (or beyond). */
function use(g: ReturnType<typeof counterStep>) {
  useEventCounter(g, g.find('p1', 'hand', ME));
  if (kind(g) === 'choose' && g.decider === 'p1') choose(g, [g.leader('p1')]);
}

describe('EB01-028 Gum-Gum Champion Rifle [Counter]', () => {
  it('Impel Down Leader: +2000 to my Leader during this battle (5000 -> 7000)', () => {
    const g = counterStep(LD.ivankov, [C.c3, C.c2]);
    use(g);
    expect(g.power(g.leader('p1'))).toBe(7000);
  });

  it('Q10: the OPPONENT chooses which of their active Characters returns', () => {
    const g = counterStep(LD.ivankov, [C.c3, C.c2]);
    use(g);
    expect(kind(g)).toBe('choose');
    expect(g.decider).toBe('p2');
  });

  it('only ACTIVE Characters are offered: the rested attacker and a rested bystander are not', () => {
    const g = counterStep(LD.ivankov, [C.c3, C.c2, { card: C.c5, rested: true }]);
    use(g);
    expect(offeredCards(g)).toEqual([C.c2, C.c3].sort());
  });

  it("the chosen Character returns to its owner's (the opponent's) hand", () => {
    const g = counterStep(LD.ivankov, [C.c3, C.c2]);
    use(g);
    choose(g, [inst(g, 'p2', 'characters', C.c3)]);
    expect(g.zone('p2', 'hand').map((c) => c.card)).toEqual([C.c3]);
    expect(
      g
        .zone('p2', 'characters')
        .map((c) => c.card)
        .sort(),
    ).toEqual([C.c2, C.c4].sort());
  });

  it('the opponent must return one (it is not "up to"): no way to choose nothing', () => {
    const g = counterStep(LD.ivankov, [C.c3, C.c2]);
    use(g);
    expect(g.legal().some((a) => a.type === 'done')).toBe(false);
  });

  it('no active opponent Character: nothing is returned, the boost still applies', () => {
    const g = counterStep(LD.ivankov, [{ card: C.c3, rested: true }]);
    use(g);
    expect(g.power(g.leader('p1'))).toBe(7000);
    expect(g.zone('p2', 'hand')).toHaveLength(0);
  });

  it('Q11: a Leader without {Impel Down} cannot use the effect at all: no boost, no return', () => {
    const g = counterStep(LD.croc, [C.c3, C.c2]);
    const id = g.find('p1', 'hand', ME);
    const can = g
      .legal()
      .some((a) => (a.type === 'activate' || a.type === 'counter') && a.card === id);
    if (can) {
      useEventCounter(g, id);
      if (kind(g) === 'choose' && g.decider === 'p1') chooseNone(g);
    }
    expect(g.power(g.leader('p1'))).toBe(5000);
    expect(g.zone('p2', 'hand')).toHaveLength(0);
    expect(g.zone('p2', 'characters')).toHaveLength(3);
  });

  it('costs 1 DON!!', () => {
    const g = counterStep(LD.ivankov, [C.c3]);
    use(g);
    expect(don(g, 'p1')).toMatchObject({ active: 2, rested: 1 });
    void act;
    void endBattle;
    void times;
    void choiceCards;
    void decision;
    void queries;
  });
});

describe('EB01-028 [Trigger]: return up to 1 Character with cost 3 or less to the bottom of the owner deck', () => {
  function triggered(mine: string[], opp: string[]) {
    const g = theirTurn(
      side(LD.ivankov, C.gordon, { life: [ME, ...times(3, C.gordon)], characters: mine }),
      side(LD.kaido, C.mohji, { characters: opp, deck: [C.sunny, ...times(5, C.mohji)] }),
    );
    attack(g, g.leader('p2'), g.leader('p1'));
    passBlock(g);
    act(g, { type: 'endCounter' });
    act(g, { type: 'trigger', activate: true });
    return g;
  }

  it('offers Characters of either side with cost 3 or less (not cost 4)', () => {
    const g = triggered([C.c3], [C.c2, C.c4]);
    expect(offeredCards(g)).toEqual([C.c2, C.c3].sort());
  });

  it("returns the opponent's Character to the BOTTOM of the opponent's deck", () => {
    const g = triggered([], [C.c2, C.c4]);
    choose(g, [inst(g, 'p2', 'characters', C.c2)]);
    const deck = g.zone('p2', 'deck').map((c) => c.card);
    expect(deck[deck.length - 1]).toBe(C.c2);
    expect(deck).toHaveLength(7);
    expect(g.zone('p2', 'hand')).toHaveLength(0);
  });

  it('my own Character goes to the bottom of MY deck', () => {
    const g = triggered([C.c3], [C.c2]);
    choose(g, [inst(g, 'p1', 'characters', C.c3)]);
    const deck = g.zone('p1', 'deck').map((c) => c.card);
    expect(deck[deck.length - 1]).toBe(C.c3);
  });

  it('"up to 1": may return nothing', () => {
    const g = triggered([], [C.c2, C.c3]);
    chooseNone(g);
    expect(g.zone('p2', 'characters')).toHaveLength(2);
  });
});
