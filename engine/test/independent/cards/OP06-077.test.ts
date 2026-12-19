/**
 * OP06-077 Black Bug (Event, Purple, cost 4, {The Vinsmoke Family}/{GERMA 66}).
 *
 * Card text: "[Main] If the number of DON!! cards on your field is equal to or less than the number on
 * your opponent's field, place up to 1 of your opponent's Characters with a cost of 5 or less at the
 * bottom of the owner's deck.
 * [Trigger] Place up to 1 of your opponent's Characters with a cost of 4 or less at the bottom of the
 * owner's deck."
 *
 * Rules: the [Main] condition is read on resolution (rested DON!! count); the [Trigger] has no DON!!
 * condition and a lower cost limit (4).
 */
import { describe, expect, it } from 'vitest';
import {
  activateTrigger,
  chars,
  choiceCards,
  deck,
  drive,
  hand,
  hitLeader,
  kind,
  playCard,
  start,
  startTheirs,
  trash,
  V,
} from './helpers-op06-ind-g3.ts';

const ID = 'OP06-077';

function main(
  opp: string[],
  o: {
    oppDon?: { active: number; rested: number };
    mineDon?: { active: number; rested: number };
  } = {},
) {
  return start({ p1: { hand: [ID] }, p2: { characters: opp, deck: [V.c1, V.c1, V.c1] }, ...o });
}

function trig(
  opp: string[],
  o: {
    mineDon?: { active: number; rested: number };
    oppDon?: { active: number; rested: number };
  } = {},
) {
  return startTheirs({
    p1: { life: [ID, V.c1, V.c1] },
    p2: { characters: opp, deck: [V.c2, V.c2, V.c2] },
    ...o,
  });
}

describe('OP06-077 Black Bug: [Main] (DON!! condition) bottom-deck a cost 5 or less Character', () => {
  it("equal DON!!: the chosen Character goes to the bottom of its owner's deck", () => {
    const g = main([V.c5, V.c2]);
    playCard(g, ID);
    drive(g, { targets: [V.c5] });
    expect(chars(g, 'p2')).toEqual([V.c2]);
    const d = deck(g, 'p2');
    expect(d).toHaveLength(4);
    expect(d[d.length - 1]).toBe(V.c5);
    expect(hand(g, 'p2')).toEqual([]);
    expect(trash(g, 'p2')).toEqual([]);
  });

  it('cost 5 or less: a cost-6 Character is not offered', () => {
    const g = main([V.c5, V.c6]);
    playCard(g, ID);
    drive(g, { stop: true });
    expect(kind(g)).toBe('choose');
    expect(choiceCards(g)).toEqual([V.c5]);
  });

  it('more DON!! than the opponent (10 v 4): nothing happens', () => {
    const g = main([V.c5], { oppDon: { active: 4, rested: 0 } });
    playCard(g, ID);
    drive(g, { targets: [V.c5] });
    expect(chars(g, 'p2')).toEqual([V.c5]);
    expect(deck(g, 'p2')).toHaveLength(3);
  });

  it('fewer DON!! than the opponent (6 v 10): it works', () => {
    const g = main([V.c3], { mineDon: { active: 6, rested: 0 } });
    playCard(g, ID);
    drive(g, { targets: [V.c3] });
    expect(chars(g, 'p2')).toEqual([]);
    expect(deck(g, 'p2')).toHaveLength(4);
  });

  it('"up to 1": may choose nothing', () => {
    const g = main([V.c5]);
    playCard(g, ID);
    drive(g, { targets: [] });
    expect(chars(g, 'p2')).toEqual([V.c5]);
  });

  it('only one Character is placed even with two eligible', () => {
    const g = main([V.c5, V.c4]);
    playCard(g, ID);
    drive(g, { targets: [V.c5, V.c4] });
    expect(chars(g, 'p2')).toHaveLength(1);
  });

  it('the Event costs 4 and goes to my trash after use', () => {
    const g = main([V.c5]);
    playCard(g, ID);
    drive(g, { targets: [V.c5] });
    expect(trash(g)).toEqual([ID]);
  });
});

describe('OP06-077 Black Bug: [Trigger] bottom-deck a cost 4 or less Character (no DON!! condition)', () => {
  it('when it is the Life card taken by an attack, the Trigger places a cost-4 Character at the bottom of its deck', () => {
    const g = trig([V.c4, V.c5]);
    hitLeader(g);
    expect(kind(g)).toBe('trigger');
    activateTrigger(g);
    drive(g, { targets: [V.c4] });
    expect(chars(g, 'p2')).toEqual([V.c5]);
    const d = deck(g, 'p2');
    expect(d[d.length - 1]).toBe(V.c4);
  });

  it('the Trigger limit is cost 4, not 5: a cost-5 Character is not offered', () => {
    const g = trig([V.c4, V.c5]);
    hitLeader(g);
    activateTrigger(g);
    drive(g, { stop: true });
    expect(choiceCards(g)).toEqual([V.c4]);
  });

  it('the Trigger works with more DON!! than the opponent (no condition)', () => {
    const g = trig([V.c3], { oppDon: { active: 3, rested: 0 } });
    hitLeader(g);
    activateTrigger(g);
    drive(g, { targets: [V.c3] });
    expect(chars(g, 'p2')).toEqual([]);
  });
});
