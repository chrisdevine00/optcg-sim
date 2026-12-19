/**
 * EB01-010 There's No Way You Could Defeat Me!! (Event, Red, cost 3, {Straw Hat Crew}/{Water Seven}).
 *
 * Card text (cards/data):
 *   "[Counter] K.O. up to 1 of your opponent's Characters with 6000 base power or less.
 *    [Trigger] K.O. up to 1 of your opponent's Characters with 5000 base power or less."
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  atMain,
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
  side,
  theirTurn,
  times,
  useEventCounter,
} from './helpers-eb01-ind-g1.ts';

const ME = 'EB01-010';

/** p2 attacks p1's Leader with Hajrudin (6000); p1 holds the Event and has 3 active DON!!. */
function counterStep(oppChars: Array<string | { card: string; don: number }> = []) {
  const g = theirTurn(
    side(LD.luffy, C.gordon, { hand: [ME], costArea: { active: 3, rested: 0 } }),
    side(LD.kaido, C.mohji, { characters: [C.c4, ...oppChars] }),
  );
  attack(g, g.find('p2', 'characters', C.c4), g.leader('p1'));
  passBlock(g);
  return g;
}

describe('EB01-010 There is No Way You Could Defeat Me!!: [Counter]', () => {
  it('K.O. the attacking 6000-power Character: the battle ends and the Leader loses no Life', () => {
    const g = counterStep();
    useEventCounter(g, g.find('p1', 'hand', ME));
    choose(g, [inst(g, 'p2', 'characters', C.c4)]);
    expect(g.zone('p2', 'characters')).toHaveLength(0);
    expect(g.life('p1')).toBe(4);
  });

  it('costs 3 DON!!', () => {
    const g = counterStep();
    useEventCounter(g, g.find('p1', 'hand', ME));
    expect(don(g, 'p1')).toMatchObject({ active: 0, rested: 3 });
  });

  it('6000 is the limit and 7000 is too much: Hajrudin (6000) is offered, Kingdew (7000) is not', () => {
    const g = counterStep([C.c5, C.c3]);
    useEventCounter(g, g.find('p1', 'hand', ME));
    expect(offeredCards(g)).toEqual([C.c3, C.c4].sort());
  });

  it('"base power": a 5000 base Character with DON!! given (7000 now) is still a legal target', () => {
    const g = counterStep([{ card: C.c3, don: 2 }]);
    useEventCounter(g, g.find('p1', 'hand', ME));
    expect(offeredCards(g)).toContain(C.c3);
  });

  it("only Characters: the opponent's Leader is not a target", () => {
    const g = counterStep();
    useEventCounter(g, g.find('p1', 'hand', ME));
    expect(offeredCards(g)).toEqual([C.c4]);
  });

  it('"up to 1": may choose nothing, the attack goes on', () => {
    const g = counterStep([C.c3]);
    useEventCounter(g, g.find('p1', 'hand', ME));
    chooseNone(g);
    expect(g.zone('p2', 'characters')).toHaveLength(2);
  });

  it('can be used on the defender side only in the Counter Step (not in my own Main Phase)', () => {
    const g = theirTurn(
      side(LD.luffy, C.gordon, { hand: [ME], costArea: { active: 3, rested: 0 } }),
      side(LD.kaido, C.mohji, { characters: [C.c4] }),
    );
    expect(canUseEventCounter(g, g.find('p1', 'hand', ME))).toBe(false);
    void atMain;
    void kind;
    void act;
  });
});

describe('EB01-010 [Trigger]: K.O. up to 1 Character with 5000 base power or less', () => {
  function triggered(oppChars: Array<string | { card: string; don: number }>) {
    const g = theirTurn(
      side(LD.luffy, C.gordon, { life: [ME, ...times(3, C.gordon)] }),
      side(LD.kaido, C.mohji, { characters: [C.sunny, ...oppChars] }),
    );
    attack(g, g.leader('p2'), g.leader('p1'));
    passBlock(g);
    act(g, { type: 'endCounter' });
    expect(kind(g)).toBe('trigger');
    return g;
  }

  it('revealing it as a Life card offers the Trigger; only 5000-or-less Characters are targets (6000 is not)', () => {
    const g = triggered([C.c3, C.c4]);
    act(g, { type: 'trigger', activate: true });
    expect(offeredCards(g)).toEqual([C.c3, C.sunny].sort());
  });

  it('K.O.s the chosen 5000 Character', () => {
    const g = triggered([C.c3, C.c4]);
    act(g, { type: 'trigger', activate: true });
    choose(g, [inst(g, 'p2', 'characters', C.c3)]);
    expect(
      g
        .zone('p2', 'characters')
        .map((c) => c.card)
        .sort(),
    ).toEqual([C.c4, C.sunny].sort());
  });
});
