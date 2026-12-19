/**
 * OP03-057 Three Thousand Worlds (Blue Event, cost 4, {Straw Hat Crew}/{East Blue}).
 * "[Main] Place up to 1 Character with a cost of 5 or less at the bottom of the owner's deck."
 * "[Trigger] Place up to 1 Character with a cost of 3 or less at the bottom of the owner's deck."
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  charIds,
  choiceCards,
  choose,
  chooseNone,
  choices,
  deckIds,
  donOf,
  handIds,
  kind,
  LD,
  mine,
  oppAttackLeader,
  pass,
  playCard,
  SC,
  theirs,
  trashIds,
  canFinish,
} from './helpers-op03-ind-g3.ts';

const ME = 'OP03-057';
const game = (opp: string[], own: string[] = []) =>
  mine({ hand: [ME], characters: own }, { characters: opp }, LD.blue, SC.blueFill);

describe('OP03-057 Three Thousand Worlds [Main]', () => {
  it("places the opponent's cost 5 Character (the limit) at the bottom of its owner's deck", () => {
    const g = game([SC.c5]);
    playCard(g, ME);
    choose(g, [g.find('p2', 'characters', SC.c5)]);
    expect(charIds(g, 'p2')).toEqual([]);
    expect(deckIds(g, 'p2').at(-1)).toBe(SC.c5);
    expect(deckIds(g, 'p2')).toHaveLength(16);
    expect(handIds(g, 'p2')).toEqual([]);
    expect(trashIds(g, 'p2')).toEqual([]);
  });

  it('a cost 6 Character is not offered, a cost 5 one is', () => {
    const g = game([SC.c6, SC.c5]);
    playCard(g, ME);
    expect(choiceCards(g)).toEqual([SC.c5]);
  });

  it('only a cost 6 Character on the field: nothing can be chosen', () => {
    const g = game([SC.c6]);
    playCard(g, ME);
    if (kind(g) === 'choose') expect(choices(g)).toEqual([]);
    expect(charIds(g, 'p2')).toEqual([SC.c6]);
  });

  it('may also target my own Character, which goes to the bottom of MY deck', () => {
    const g = game([], [SC.c4]);
    playCard(g, ME);
    choose(g, [g.find('p1', 'characters', SC.c4)]);
    expect(charIds(g)).toEqual([]);
    expect(deckIds(g).at(-1)).toBe(SC.c4);
    expect(deckIds(g, 'p2')).toHaveLength(15);
  });

  it('"up to 1": nothing may be chosen', () => {
    const g = game([SC.c3]);
    playCard(g, ME);
    expect(canFinish(g)).toBe(true);
    chooseNone(g);
    expect(charIds(g, 'p2')).toEqual([SC.c3]);
  });

  it('"up to 1": with two valid targets only the chosen one moves', () => {
    const g = game([SC.c3, SC.c2]);
    playCard(g, ME);
    choose(g, [g.find('p2', 'characters', SC.c3)]);
    expect(charIds(g, 'p2')).toEqual([SC.c2]);
  });

  it('costs 4 DON!!', () => {
    const g = game([SC.c3]);
    playCard(g, ME);
    expect(donOf(g, 'p1')).toMatchObject({ active: 6, rested: 4 });
  });

  it('the Event is trashed after resolving', () => {
    const g = game([SC.c3]);
    playCard(g, ME);
    choose(g, [g.find('p2', 'characters', SC.c3)]);
    expect(trashIds(g)).toEqual([ME]);
  });
});

describe('OP03-057 Three Thousand Worlds [Trigger]', () => {
  const trig = (opp: string[]) =>
    theirs(
      { life: [ME, SC.blueFill, SC.blueFill, SC.blueFill], characters: [] },
      { characters: opp },
      LD.blue,
      SC.blueFill,
    );
  function reveal(g: ReturnType<typeof trig>) {
    oppAttackLeader(g);
    pass(g);
    act(g, { type: 'trigger', activate: true });
  }

  it('cost limit is 3 here: cost 3 is placed at the bottom, cost 4 is not offered', () => {
    const g = trig([SC.c4, SC.c3]);
    reveal(g);
    expect(choiceCards(g)).toEqual([SC.c3]);
    choose(g, [g.find('p2', 'characters', SC.c3)]);
    expect(charIds(g, 'p2')).toEqual([SC.c4]);
    expect(deckIds(g, 'p2').at(-1)).toBe(SC.c3);
  });

  it('declining to activate adds the Event to my hand and moves nothing', () => {
    const g = trig([SC.c3]);
    oppAttackLeader(g);
    pass(g);
    act(g, { type: 'trigger', activate: false });
    expect(handIds(g)).toEqual([ME]);
    expect(charIds(g, 'p2')).toEqual([SC.c3]);
  });
});
