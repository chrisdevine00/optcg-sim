/**
 * OP04-055 Plague Rounds (Blue Event, cost 2, {Animal Kingdom Pirates}).
 * "[Main] You may trash 1 [Ice Oni] from your hand and place 1 Character with a cost of 4 or less at
 * the bottom of the owner's deck: Play 1 [Ice Oni] from your trash."
 * "[Trigger] Activate this card's [Main] effect."
 * Official Q&A: after paying, the [Ice Oni] must be played; my own Character may be placed; the
 * effect cannot be used without placing a Character.
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  charIds,
  choices,
  deckIds,
  decision,
  drive,
  handIds,
  LD,
  mine,
  playCard,
  SC,
  theirs,
  toCounterStep,
  toDamage,
  trashIds,
  kind,
  fillN,
} from './helpers-op04-ind-g3.ts';

const ME = 'OP04-055';
const IO = SC.iceOni;

function go(opts: { hand?: string[]; mine?: string[]; opp?: string[]; trash?: string[] } = {}) {
  return mine(
    { hand: opts.hand ?? [ME, IO], characters: opts.mine ?? [], trash: opts.trash ?? [] },
    { characters: opts.opp ?? [SC.c4] },
    LD.akpBlue,
  );
}

describe('OP04-055 Plague Rounds', () => {
  it('happy path: trash [Ice Oni] from hand, place a cost 4 Character at the bottom of its owner deck, play [Ice Oni] from trash', () => {
    const g = go();
    const target = g.find('p2', 'characters', SC.c4);
    playCard(g, ME);
    drive(g, [g.find('p1', 'hand', IO), target]);
    expect(charIds(g, 'p1')).toEqual([IO]);
    expect(charIds(g, 'p2')).toEqual([]);
    expect(deckIds(g, 'p2')[deckIds(g, 'p2').length - 1]).toBe(SC.c4);
    expect(trashIds(g, 'p1')).toEqual([ME]);
    expect(handIds(g, 'p1')).toEqual([]);
  });

  it('the placed Character goes to its owner deck, not to the trash or hand', () => {
    const g = go();
    playCard(g, ME);
    drive(g, [g.find('p1', 'hand', IO), g.find('p2', 'characters', SC.c4)]);
    expect(trashIds(g, 'p2')).toEqual([]);
    expect(handIds(g, 'p2')).toEqual([]);
  });

  it('only Characters with cost 4 or less can be placed: a cost 5 Character is not offered', () => {
    const g = go({ opp: [SC.c5, SC.c4, SC.c3] });
    playCard(g, ME);
    for (let i = 0; i < 4; i++) {
      const own = choices(g).filter((c) => g.card(c).card === IO);
      if (own.length) act(g, { type: 'pick', choice: own[0]! });
      else if (decision(g)?.kind === 'optional') act(g, { type: 'optional', accept: true });
    }
    expect(kind(g)).toBe('choose');
    expect(
      choices(g)
        .map((c) => g.card(c).card)
        .sort(),
    ).toEqual([SC.c3, SC.c4].sort());
  });

  it('Q&A: my own Character with cost 4 or less can be placed at the bottom of my deck', () => {
    const g = go({ mine: [SC.c2], opp: [] });
    playCard(g, ME);
    drive(g, [g.find('p1', 'hand', IO), g.find('p1', 'characters', SC.c2)]);
    expect(charIds(g, 'p1')).toEqual([IO]);
    expect(deckIds(g, 'p1')[deckIds(g, 'p1').length - 1]).toBe(SC.c2);
  });

  it('Q&A: without a Character to place (none with cost 4 or less) nothing is trashed or played', () => {
    const g = go({ opp: [SC.c5] });
    playCard(g, ME);
    drive(g);
    expect(handIds(g, 'p1')).toEqual([IO]);
    expect(charIds(g, 'p1')).toEqual([]);
    expect(trashIds(g, 'p1')).toEqual([ME]);
    expect(charIds(g, 'p2')).toEqual([SC.c5]);
  });

  it('without an [Ice Oni] in hand the cost cannot be paid: the Character stays', () => {
    const g = go({ hand: [ME, SC.c3] });
    playCard(g, ME);
    drive(g);
    expect(charIds(g, 'p2')).toEqual([SC.c4]);
    expect(charIds(g, 'p1')).toEqual([]);
    expect(handIds(g, 'p1')).toEqual([SC.c3]);
  });

  it('Q&A: once both costs are paid the [Ice Oni] must be played; there is no way to decline that', () => {
    const g = go();
    playCard(g, ME);
    drive(g, [g.find('p1', 'hand', IO), g.find('p2', 'characters', SC.c4)]);
    expect(charIds(g, 'p1')).toEqual([IO]);
    expect(g.zone('p1', 'characters').every((c) => !c.rested)).toBe(true);
  });

  it('with another [Ice Oni] already in the trash, one [Ice Oni] ends on the field and one stays in the trash', () => {
    const g = go({ trash: [IO] });
    playCard(g, ME);
    drive(g, [g.find('p1', 'hand', IO), g.find('p2', 'characters', SC.c4)]);
    // two [Ice Oni] are in the trash now: I choose which one to play
    expect(kind(g)).toBe('choose');
    act(g, { type: 'pick', choice: choices(g)[0]! });
    expect(charIds(g, 'p1')).toEqual([IO]);
    expect(trashIds(g, 'p1').filter((c) => c === IO)).toHaveLength(1);
  });

  it('"[Ice Oni]" is paid in full: a different cost 8 Character in hand is not an [Ice Oni]', () => {
    const g = go({ hand: [ME, SC.c8] });
    playCard(g, ME);
    drive(g);
    expect(handIds(g, 'p1')).toEqual([SC.c8]);
    expect(charIds(g, 'p2')).toEqual([SC.c4]);
  });

  it('[Trigger]: activating it from Life uses the [Main] effect', () => {
    const g = theirs(
      { hand: [IO], life: [ME, SC.g1, SC.g1], characters: [] },
      { characters: [SC.c4] },
      LD.akpBlue,
    );
    toCounterStep(g, g.find('p2', 'characters', SC.c4));
    toDamage(g);
    act(g, { type: 'trigger', activate: true });
    drive(g, [g.find('p1', 'hand', IO), g.find('p2', 'characters', SC.c4)]);
    expect(charIds(g, 'p1')).toEqual([IO]);
    expect(charIds(g, 'p2')).toEqual([]);
    void fillN;
  });
});
