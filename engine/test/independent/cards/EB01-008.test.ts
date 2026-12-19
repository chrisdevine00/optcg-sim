/**
 * EB01-008 LittleOars Jr. (Character, Red, cost 6, 7000, Counter +1000, {Giant}/{Whitebeard Pirates Allies}).
 *
 * Card text (cards/data):
 *   "[Once Per Turn] If this Character would be K.O.'d by an effect, you may trash 1 Event or
 *    Stage card from your hand instead."
 *
 * Q&A Q3: without an Event or Stage card in hand the effect cannot prevent the K.O.
 *
 * Scenery: OP18-040 Diable Jambe Flambe Shot (Green Event, cost 4; p2 leads with the Green
 * ST02-001): "[Main] K.O. up to 1 of your opponent's rested Characters with a cost of 7 or less."
 * LittleOars (cost 6) is placed rested so the Event can reach it.
 */
import { describe, expect, it } from 'vitest';
import {
  accept,
  atMain,
  attack,
  C,
  choiceCards,
  choose,
  decline,
  endBattle,
  inst,
  kind,
  LD,
  offered,
  passBlock,
  passCounter,
  payWith,
  playFromHand,
  side,
  theirTurn,
  times,
  X,
} from './helpers-eb01-ind-g1.ts';

const ME = 'EB01-008';

function setup(hand: string[], kos = 1, extraChars: string[] = []) {
  return theirTurn(
    side(LD.luffy, C.gordon, {
      characters: [{ card: ME, rested: true }, ...extraChars],
      hand,
    }),
    side(LD.kid, C.mohji, { hand: times(kos, X.ko), costArea: { active: 10, rested: 0 } }),
  );
}

/** p2 plays the K.O. Event and targets `target`. Stops at the first decision after the target pick. */
function ko(g: ReturnType<typeof setup>, target: string, nth = 0) {
  playFromHand(g, X.ko, nth);
  choose(g, [target]);
}

describe('EB01-008 LittleOars Jr.', () => {
  it('K.O. by an effect with an Event in hand: asks, and trashing the Event keeps it on the field', () => {
    const g = setup([X.event]);
    ko(g, inst(g, 'p1', 'characters', ME));
    expect(offered(g, 'p1')).toBe(true);
    accept(g);
    payWith(g, [g.find('p1', 'hand', X.event)]);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([ME]);
    expect(g.zone('p1', 'trash').map((c) => c.card)).toEqual([X.event]);
  });

  it('a Stage card in hand works too', () => {
    const g = setup([X.stage]);
    ko(g, inst(g, 'p1', 'characters', ME));
    accept(g);
    payWith(g, [g.find('p1', 'hand', X.stage)]);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([ME]);
    expect(g.zone('p1', 'trash').map((c) => c.card)).toEqual([X.stage]);
  });

  it('only Event and Stage cards can be trashed: a Character in hand is not offered', () => {
    const g = setup([C.c3, X.event, X.stage]);
    ko(g, inst(g, 'p1', 'characters', ME));
    accept(g);
    expect(choiceCards(g)).toEqual([X.event, X.stage].sort());
  });

  it('Q3: with no Event or Stage in hand the K.O. goes through', () => {
    const g = setup([C.c3]);
    ko(g, inst(g, 'p1', 'characters', ME));
    expect(offered(g, 'p1')).toBe(false);
    expect(g.zone('p1', 'characters')).toHaveLength(0);
    expect(g.zone('p1', 'trash').map((c) => c.card)).toEqual([ME]);
  });

  it('"you may": declining lets it be K.O.d and keeps the Event in hand', () => {
    const g = setup([X.event]);
    ko(g, inst(g, 'p1', 'characters', ME));
    decline(g);
    expect(g.zone('p1', 'characters')).toHaveLength(0);
    expect(g.zone('p1', 'hand').map((c) => c.card)).toEqual([X.event]);
  });

  it('[Once Per Turn]: a second K.O. by an effect in the same turn is not replaced', () => {
    const g = setup([X.event, X.event], 2);
    ko(g, inst(g, 'p1', 'characters', ME));
    accept(g);
    payWith(g, [g.find('p1', 'hand', X.event)]);
    expect(atMain(g, 'p2')).toBe(true);
    ko(g, inst(g, 'p1', 'characters', ME));
    expect(offered(g, 'p1')).toBe(false);
    expect(g.zone('p1', 'characters')).toHaveLength(0);
    expect(g.zone('p1', 'hand')).toHaveLength(1);
  });

  it('only for K.O.s "by an effect": a K.O. in battle is not replaced', () => {
    const g = theirTurn(
      side(LD.luffy, C.gordon, { characters: [{ card: ME, rested: true }], hand: [X.event] }),
      side(LD.kaido, C.mohji, { characters: [C.c8] }),
    );
    attack(g, inst(g, 'p2', 'characters', C.c8), inst(g, 'p1', 'characters', ME));
    passBlock(g);
    passCounter(g);
    expect(kind(g)).not.toBe('optional');
    expect(g.zone('p1', 'characters')).toHaveLength(0);
    expect(g.zone('p1', 'hand').map((c) => c.card)).toEqual([X.event]);
    void endBattle;
  });
});
