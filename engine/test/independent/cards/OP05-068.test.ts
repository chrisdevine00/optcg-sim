/**
 * OP05-068 Chopa-Emon (Character, Purple, cost 2, 3000, Counter +1000, Animal / Straw Hat Crew).
 *
 * Card text: "[On Play] If you have 8 or more DON!! cards on your field, set up to 1 of your purple
 * [Straw Hat Crew] type Characters with 6000 power or less as active."
 */
import { describe, expect, it } from 'vitest';
import {
  choiceCards,
  choose,
  chooseNone,
  decision,
  mine,
  playCard,
  SC,
} from './helpers-op05-ind-g3.ts';

const ME = 'OP05-068';
const R = (card: string) => ({ card, rested: true });
const cast = (active: number, chars: (string | { card: string; rested: boolean })[]) =>
  mine({ hand: [ME], costArea: { active, rested: 0 }, characters: chars });

describe('OP05-068 Chopa-Emon', () => {
  it('8 DON!!: a rested purple Straw Hat Crew Character with 6000 power is set active', () => {
    const g = cast(8, [R(SC.usoppP6)]);
    playCard(g, ME);
    choose(g, [g.find('p1', 'characters', SC.usoppP6)]);
    expect(g.card(g.find('p1', 'characters', SC.usoppP6)).rested).toBe(false);
  });

  it('7 DON!!: no effect, the Character stays rested', () => {
    const g = cast(7, [R(SC.usoppP6)]);
    playCard(g, ME);
    expect(decision(g)?.kind).toBe('main');
    expect(g.card(g.find('p1', 'characters', SC.usoppP6)).rested).toBe(true);
  });

  it('power above 6000 (San-Gorou 8000) is not offered', () => {
    const g = cast(8, [R(SC.usoppP6), R(SC.sanGorou8)]);
    playCard(g, ME);
    expect(choiceCards(g)).toEqual([ME, SC.usoppP6].sort());
  });

  it('a non-purple Straw Hat Crew Character (black Luffy) is not offered', () => {
    const g = cast(8, [R(SC.luffyBlack5), R(SC.usoppP6)]);
    playCard(g, ME);
    expect(choiceCards(g)).toEqual([ME, SC.usoppP6].sort());
  });

  it('a purple non-Straw-Hat Character (Gordon) is not offered', () => {
    const g = cast(8, [R(SC.g1), R(SC.usoppP6)]);
    playCard(g, ME);
    expect(choiceCards(g)).toEqual([ME, SC.usoppP6].sort());
  });

  it('"up to 1": choosing none leaves everything rested', () => {
    const g = cast(8, [R(SC.usoppP6)]);
    playCard(g, ME);
    chooseNone(g);
    expect(g.card(g.find('p1', 'characters', SC.usoppP6)).rested).toBe(true);
  });

  it('only 1 is set active when two qualify', () => {
    const g = cast(8, [R(SC.usoppP6), R('OP02-043'), R('OP05-062')]);
    playCard(g, ME);
    choose(g, [g.find('p1', 'characters', SC.usoppP6)]);
    expect(g.card(g.find('p1', 'characters', 'OP05-062')).rested).toBe(true);
  });

  it('opponent Characters are never offered', () => {
    const g = mine(
      { hand: [ME], costArea: { active: 8, rested: 0 }, characters: [R(SC.usoppP6)] },
      { characters: [{ card: 'OP05-062', rested: true }] },
    );
    playCard(g, ME);
    expect(choiceCards(g)).toEqual([ME, SC.usoppP6].sort());
  });
});
