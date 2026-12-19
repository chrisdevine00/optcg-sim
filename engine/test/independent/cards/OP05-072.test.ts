/**
 * OP05-072 Hone-Kichi (Character, Purple, cost 4, 6000, no Counter, Straw Hat Crew).
 *
 * Card text: "[On Play] If you have 8 or more DON!! cards on your field, give up to 2 of your opponent's
 * Characters −2000 power during this turn."
 */
import { describe, expect, it } from 'vitest';
import { endTurn } from '../helpers.ts';
import {
  choiceCards,
  choose,
  chooseNone,
  decision,
  mine,
  playCard,
  SC,
} from './helpers-op05-ind-g3.ts';

const ME = 'OP05-072';
const cast = (active: number, opp: string[] = [SC.c4, SC.c5, SC.c3], mineChars: string[] = []) =>
  mine({ hand: [ME], costArea: { active, rested: 0 }, characters: mineChars }, { characters: opp });
const pw = (g: ReturnType<typeof cast>, c: string) => g.power(g.find('p2', 'characters', c));

describe('OP05-072 Hone-Kichi', () => {
  it('8 DON!!: two chosen Characters get -2000', () => {
    const g = cast(8);
    playCard(g, ME);
    choose(g, [g.find('p2', 'characters', SC.c4), g.find('p2', 'characters', SC.c5)]);
    expect(pw(g, SC.c4)).toBe(4000);
    expect(pw(g, SC.c5)).toBe(5000);
    expect(pw(g, SC.c3)).toBe(5000);
  });

  it('7 DON!!: no effect', () => {
    const g = cast(7);
    playCard(g, ME);
    expect(decision(g)?.kind).toBe('main');
    expect(pw(g, SC.c4)).toBe(6000);
  });

  it('"up to 2": a single Character may be chosen', () => {
    const g = cast(8);
    playCard(g, ME);
    choose(g, [g.find('p2', 'characters', SC.c4)]);
    expect(pw(g, SC.c4)).toBe(4000);
    expect(pw(g, SC.c5)).toBe(7000);
  });

  it('"up to 2": choosing none changes nothing', () => {
    const g = cast(8);
    playCard(g, ME);
    chooseNone(g);
    expect(pw(g, SC.c4)).toBe(6000);
  });

  it('no more than 2 Characters get the penalty with 3 candidates', () => {
    const g = cast(8);
    playCard(g, ME);
    choose(g, [g.find('p2', 'characters', SC.c3), g.find('p2', 'characters', SC.c4)]);
    const changed = [SC.c3, SC.c4, SC.c5].filter(
      (c) => pw(g, c) !== { [SC.c3]: 5000, [SC.c4]: 6000, [SC.c5]: 7000 }[c],
    );
    expect(changed).toHaveLength(2);
  });

  it('only opposing Characters are offered', () => {
    const g = cast(8, [SC.c4], [SC.c2]);
    playCard(g, ME);
    expect(choiceCards(g)).toEqual([SC.c4]);
  });

  it('"during this turn": back to normal next turn', () => {
    const g = cast(8);
    playCard(g, ME);
    choose(g, [g.find('p2', 'characters', SC.c4), g.find('p2', 'characters', SC.c5)]);
    endTurn(g);
    expect(pw(g, SC.c4)).toBe(6000);
    expect(pw(g, SC.c5)).toBe(7000);
  });

  it('rested DON!! count towards 8 (4 + 4 rested)', () => {
    const g = mine({ hand: [ME], costArea: { active: 4, rested: 4 } }, { characters: [SC.c4] });
    playCard(g, ME);
    expect(choiceCards(g)).toEqual([SC.c4]);
  });
});
