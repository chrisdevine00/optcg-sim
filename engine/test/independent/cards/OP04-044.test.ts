/**
 * OP04-044 Kaido (Blue Character, cost 10, 12000, no Counter, {Animal Kingdom Pirates}/{The Four Emperors}).
 * "[On Play] Return up to 1 Character with a cost of 8 or less and up to 1 Character with a cost of 3
 * or less to the owner's hand."
 */
import { describe, expect, it } from 'vitest';
import {
  charIds,
  choiceCards,
  choose,
  chooseNone,
  decision,
  handIds,
  kind,
  LD,
  mine,
  playCard,
  SC,
  trashIds,
} from './helpers-op04-ind-g3.ts';

const ME = 'OP04-044';
const go = (oppChars: string[], myChars: string[] = []) =>
  mine({ hand: [ME], characters: myChars }, { characters: oppChars }, LD.akpBlue);

describe('OP04-044 Kaido', () => {
  it('happy path: one Character with cost 8 or less and one with cost 3 or less go to their owner hands', () => {
    const g = go([SC.c8, SC.c3, SC.c10]);
    playCard(g, ME);
    choose(g, [g.find('p2', 'characters', SC.c8)]);
    choose(g, [g.find('p2', 'characters', SC.c3)]);
    expect(charIds(g, 'p2')).toEqual([SC.c10]);
    expect(handIds(g, 'p2').slice(0, 2)).toEqual(expect.arrayContaining([SC.c8, SC.c3]));
    expect(trashIds(g, 'p2')).toEqual([]);
  });

  it('the first pick offers cost 8 or less only: a cost 10 Character is not offered', () => {
    const g = go([SC.c8, SC.c3, SC.c10]);
    playCard(g, ME);
    expect(kind(g)).toBe('choose');
    expect(choiceCards(g)).not.toContain(SC.c10);
    expect(choiceCards(g)).toEqual(expect.arrayContaining([SC.c8, SC.c3]));
  });

  it('a cost 9 or more Character stays: with only a cost 10 Character nothing is offered and it stays', () => {
    const g = go([SC.c10]);
    playCard(g, ME);
    expect(charIds(g, 'p2')).toEqual([SC.c10]);
    expect(decision(g)?.kind).toBe('main');
  });

  it('the cost 3 or less slot: a cost 4 Character cannot be the second pick', () => {
    const g = go([SC.c8, SC.c4]);
    playCard(g, ME);
    choose(g, [g.find('p2', 'characters', SC.c8)]);
    // nothing with cost 3 or less is left: the effect ends with the cost 4 Character in play
    expect(charIds(g, 'p2')).toEqual([SC.c4]);
    expect(decision(g)?.kind).toBe('main');
  });

  it('the cost 3 or less slot may take a cheap Character while the first slot takes none ("up to 1" each)', () => {
    const g = go([SC.c8, SC.c2]);
    playCard(g, ME);
    chooseNone(g);
    choose(g, [g.find('p2', 'characters', SC.c2)]);
    expect(charIds(g, 'p2')).toEqual([SC.c8]);
    expect(handIds(g, 'p2')).toContain(SC.c2);
  });

  it('choosing nothing at all returns nothing', () => {
    const g = go([SC.c8, SC.c2]);
    playCard(g, ME);
    chooseNone(g);
    chooseNone(g);
    expect(charIds(g, 'p2')).toEqual([SC.c2, SC.c8].sort());
  });

  it('two different cheap Characters can fill both slots', () => {
    const g = go([SC.c3, SC.c2]);
    playCard(g, ME);
    choose(g, [g.find('p2', 'characters', SC.c3)]);
    choose(g, [g.find('p2', 'characters', SC.c2)]);
    expect(charIds(g, 'p2')).toEqual([]);
    expect(handIds(g, 'p2')).toEqual(expect.arrayContaining([SC.c3, SC.c2]));
  });

  it('"Character" is not limited to the opponent: my own cost 3 Character can be returned to my hand', () => {
    const g = go([], [SC.c3]);
    playCard(g, ME);
    expect(choiceCards(g)).toContain(SC.c3);
    choose(g, [g.find('p1', 'characters', SC.c3)]);
    expect(charIds(g, 'p1')).toEqual([ME]);
    expect(handIds(g, 'p1')).toContain(SC.c3);
  });

  it('Kaido himself (cost 10) is not a legal target of his own effect', () => {
    const g = go([SC.c3]);
    playCard(g, ME);
    expect(choiceCards(g)).not.toContain(ME);
  });

  it('it costs 10: with 9 active DON!! the card cannot be played', () => {
    const g = mine({ hand: [ME], costArea: { active: 9, rested: 0 } }, {}, LD.akpBlue);
    expect(
      g.legal().some((a) => a.type === 'playCard' && a.card === g.find('p1', 'hand', ME)),
    ).toBe(false);
  });
});
