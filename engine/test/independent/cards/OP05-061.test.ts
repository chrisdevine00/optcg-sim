/**
 * OP05-061 Uso-Hachi (Character, Purple, cost 3, 4000, Counter +2000, Straw Hat Crew).
 *
 * Card text: "[DON!! x1][When Attacking] If you have 8 or more DON!! cards on your field, rest up to 1
 * of your opponent's Characters with a cost of 4 or less."
 */
import { describe, expect, it } from 'vitest';
import { attack } from '../helpers.ts';
import { choiceCards, choose, chooseNone, decision, mine, SC } from './helpers-op05-ind-g3.ts';

const ME = 'OP05-061';
function setup(attachedDon: number, active: number, oppChars: string[] = [SC.c4, SC.c5]) {
  const g = mine(
    { characters: [{ card: ME, don: attachedDon }], costArea: { active, rested: 0 } },
    { characters: oppChars },
  );
  attack(g, g.find('p1', 'characters', ME), g.leader('p2'));
  return g;
}

describe('OP05-061 Uso-Hachi', () => {
  it('8 DON!! on the field (7 + 1 attached): rests a cost-4 Character', () => {
    const g = setup(1, 7);
    choose(g, [g.find('p2', 'characters', SC.c4)]);
    expect(g.card(g.find('p2', 'characters', SC.c4)).rested).toBe(true);
  });

  it('cost 5 is not offered', () => {
    const g = setup(1, 7);
    expect(choiceCards(g)).toEqual([SC.c4]);
  });

  it('7 DON!! on the field: no effect', () => {
    const g = setup(1, 6);
    expect(decision(g)?.kind).not.toBe('choose');
    expect(g.card(g.find('p2', 'characters', SC.c4)).rested).toBe(false);
  });

  it('[DON!! x1]: with no DON!! attached it cannot even... the effect does not fire', () => {
    const g = setup(0, 8);
    expect(decision(g)?.kind).not.toBe('choose');
    expect(g.card(g.find('p2', 'characters', SC.c4)).rested).toBe(false);
  });

  it('2 attached DON!! also satisfy [DON!! x1] (10 on the field)', () => {
    const g = setup(2, 8);
    choose(g, [g.find('p2', 'characters', SC.c4)]);
    expect(g.card(g.find('p2', 'characters', SC.c4)).rested).toBe(true);
  });

  it('"up to 1": choosing none rests nothing', () => {
    const g = setup(1, 7);
    chooseNone(g);
    expect(g.card(g.find('p2', 'characters', SC.c4)).rested).toBe(false);
  });

  it('only 1 Character is rested when two qualify', () => {
    const g = setup(1, 7, [SC.c4, SC.c3]);
    choose(g, [g.find('p2', 'characters', SC.c3)]);
    expect(g.card(g.find('p2', 'characters', SC.c4)).rested).toBe(false);
  });

  it('only opposing Characters are offered, not my own', () => {
    const g = mine(
      { characters: [{ card: ME, don: 1 }, SC.c2], costArea: { active: 7, rested: 0 } },
      { characters: [SC.c4] },
    );
    attack(g, g.find('p1', 'characters', ME), g.leader('p2'));
    expect(choiceCards(g)).toEqual([SC.c4]);
  });
});
