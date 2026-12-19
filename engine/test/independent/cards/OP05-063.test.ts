/**
 * OP05-063 O-Robi (Character, Purple, cost 4, 5000, Counter +1000, Straw Hat Crew).
 *
 * Card text: "[On Play] If you have 8 or more DON!! cards on your field, K.O. up to 1 of your
 * opponent's Characters with a cost of 3 or less."
 */
import { describe, expect, it } from 'vitest';
import {
  charIds,
  choiceCards,
  choose,
  chooseNone,
  decision,
  mine,
  playCard,
  SC,
  trashIds,
} from './helpers-op05-ind-g3.ts';

const ME = 'OP05-063';
const cast = (
  active: number,
  rested = 0,
  opp: string[] = [SC.c3, SC.c4],
  mineChars: string[] = [],
) => mine({ hand: [ME], costArea: { active, rested }, characters: mineChars }, { characters: opp });

describe('OP05-063 O-Robi', () => {
  it('8 DON!! (still on the field after paying cost 4): K.O.s a cost-3 Character', () => {
    const g = cast(8);
    playCard(g, ME);
    choose(g, [g.find('p2', 'characters', SC.c3)]);
    expect(charIds(g, 'p2')).toEqual([SC.c4]);
    expect(trashIds(g, 'p2')).toContain(SC.c3);
  });

  it('cost 4 is not offered (3 or less only)', () => {
    const g = cast(8);
    playCard(g, ME);
    expect(choiceCards(g)).toEqual([SC.c3]);
  });

  it('7 DON!!: the play resolves with no K.O.', () => {
    const g = cast(7);
    playCard(g, ME);
    expect(decision(g)?.kind).toBe('main');
    expect(charIds(g, 'p2')).toEqual([SC.c3, SC.c4].sort());
  });

  it('rested DON!! count (4 active + 4 rested = 8)', () => {
    const g = cast(4, 4);
    playCard(g, ME);
    choose(g, [g.find('p2', 'characters', SC.c3)]);
    expect(charIds(g, 'p2')).toEqual([SC.c4]);
  });

  it('"up to 1": choosing none K.O.s nothing', () => {
    const g = cast(8);
    playCard(g, ME);
    chooseNone(g);
    expect(charIds(g, 'p2')).toEqual([SC.c3, SC.c4].sort());
  });

  it('only one Character is K.O.d when two qualify', () => {
    const g = cast(8, 0, [SC.c3, SC.c2]);
    playCard(g, ME);
    choose(g, [g.find('p2', 'characters', SC.c3)]);
    expect(charIds(g, 'p2')).toEqual([SC.c2]);
  });

  it('only opposing Characters: my own cost-2 Character is not offered', () => {
    const g = cast(8, 0, [SC.c3], [SC.c2]);
    playCard(g, ME);
    expect(choiceCards(g)).toEqual([SC.c3]);
  });

  it('opponent with only cost 4+ Characters: nothing to K.O., play completes', () => {
    const g = cast(8, 0, [SC.c4]);
    playCard(g, ME);
    expect(charIds(g, 'p2')).toEqual([SC.c4]);
    expect(charIds(g)).toEqual([ME]);
  });
});
