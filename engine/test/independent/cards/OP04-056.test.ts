/**
 * OP04-056 Gum-Gum Red Roc (Blue Event, cost 6, {Straw Hat Crew}).
 * "[Main] Place up to 1 Character at the bottom of the owner's deck."
 * "[Trigger] Place up to 1 Character with a cost of 4 or less at the bottom of the owner's deck."
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  charIds,
  choiceCards,
  choose,
  chooseNone,
  deckIds,
  handIds,
  kind,
  LD,
  mine,
  playCard,
  SC,
  theirs,
  toCounterStep,
  toDamage,
  trashIds,
} from './helpers-op04-ind-g3.ts';

const ME = 'OP04-056';
const go = (opp: string[], mineChars: string[] = [], active = 10) =>
  mine(
    { hand: [ME], characters: mineChars, costArea: { active, rested: 0 } },
    { characters: opp },
    LD.akpBlue,
  );
const trig = (opp: string[]) => {
  const g = theirs({ life: [ME, SC.g1, SC.g1] }, { characters: opp }, LD.akpBlue);
  toCounterStep(g, g.find('p2', 'characters', opp[0]!));
  toDamage(g);
  return g;
};

describe('OP04-056 Gum-Gum Red Roc', () => {
  it('[Main] places a Character of any cost (cost 10) at the bottom of its owner deck', () => {
    const g = go([SC.c10]);
    playCard(g, ME);
    choose(g, [g.find('p2', 'characters', SC.c10)]);
    expect(charIds(g, 'p2')).toEqual([]);
    expect(deckIds(g, 'p2')[deckIds(g, 'p2').length - 1]).toBe(SC.c10);
    expect(handIds(g, 'p2')).toEqual([]);
    expect(trashIds(g, 'p2')).toEqual([]);
  });

  it('[Main] offers every Character on the field, cheap and expensive', () => {
    const g = go([SC.c10, SC.c1, SC.c8]);
    playCard(g, ME);
    expect(choiceCards(g)).toEqual([SC.c1, SC.c8, SC.c10].sort());
  });

  it('[Main] "Character" includes my own: my Character goes to the bottom of my deck', () => {
    const g = go([], [SC.c7]);
    playCard(g, ME);
    choose(g, [g.find('p1', 'characters', SC.c7)]);
    expect(charIds(g, 'p1')).toEqual([]);
    expect(deckIds(g, 'p1')[deckIds(g, 'p1').length - 1]).toBe(SC.c7);
  });

  it('[Main] "up to 1": only one Character is placed, and choosing none is allowed', () => {
    const g = go([SC.c8, SC.c3]);
    playCard(g, ME);
    chooseNone(g);
    expect(charIds(g, 'p2')).toHaveLength(2);
  });

  it('[Main] only one Character is placed even when two are on the field', () => {
    const g = go([SC.c8, SC.c3]);
    playCard(g, ME);
    choose(g, [g.find('p2', 'characters', SC.c8)]);
    expect(charIds(g, 'p2')).toEqual([SC.c3]);
  });

  it('it costs 6: with 5 active DON!! it cannot be played', () => {
    const g = go([SC.c8], [], 5);
    expect(g.legal().some((a) => a.type === 'playCard')).toBe(false);
  });

  it('[Main] the Event goes to the trash after use', () => {
    const g = go([SC.c8]);
    playCard(g, ME);
    choose(g, [g.find('p2', 'characters', SC.c8)]);
    expect(trashIds(g, 'p1')).toEqual([ME]);
  });

  it('[Trigger]: places a Character with cost 4 or less at the bottom of its owner deck', () => {
    const g = trig([SC.c4, SC.c5]);
    act(g, { type: 'trigger', activate: true });
    expect(kind(g)).toBe('choose');
    expect(choiceCards(g)).toEqual([SC.c4]);
    choose(g, [g.find('p2', 'characters', SC.c4)]);
    expect(charIds(g, 'p2')).toEqual([SC.c5]);
    expect(deckIds(g, 'p2')[deckIds(g, 'p2').length - 1]).toBe(SC.c4);
  });

  it('[Trigger]: a cost 5 Character is not a legal target', () => {
    const g = trig([SC.c5, SC.c4]);
    act(g, { type: 'trigger', activate: true });
    expect(choiceCards(g)).not.toContain(SC.c5);
  });

  it('[Trigger] not activated: the card goes to hand and nothing is placed', () => {
    const g = trig([SC.c4]);
    act(g, { type: 'trigger', activate: false });
    expect(handIds(g, 'p1')).toEqual([ME]);
    expect(charIds(g, 'p2')).toEqual([SC.c4]);
  });
});
