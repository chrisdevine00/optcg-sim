/**
 * OP05-075 Mr.1(Daz.Bonez) (Character, Purple, cost 1, 1000, Counter +1000, Baroque Works).
 *
 * Card text: "[On Your Opponent's Attack][Once Per Turn] DON!! −1 (You may return the specified number
 * of DON!! cards from your field to your DON!! deck.): Play up to 1 [Baroque Works] type Character
 * card with a cost of 3 or less from your hand."
 * Official Q&A: a Mr.1 played by this effect cannot activate during that same attack.
 */
import { describe, expect, it } from 'vitest';
import { attack, passBlock, passCounter } from '../helpers.ts';
import {
  accept,
  act,
  charIds,
  choiceCards,
  choose,
  chooseNone,
  decline,
  decision,
  donOf,
  mine,
  offered,
  payDon,
  SC,
  theirs,
} from './helpers-op05-ind-g3.ts';

const ME = 'OP05-075';
function def(hand: string[], don = { active: 3, rested: 0 }, oppChars: string[] = [SC.c3, SC.c2]) {
  const g = theirs({ characters: [ME], hand, costArea: don }, { characters: oppChars });
  attack(g, g.leader('p2'), g.leader('p1'));
  return g;
}

describe('OP05-075 Mr.1(Daz.Bonez)', () => {
  it('happy path: DON!! −1, a [Baroque Works] cost-3 Character is played from hand', () => {
    const g = def([SC.sunday]);
    expect(offered(g, 'p1')).toBe(true);
    accept(g);
    payDon(g, 1);
    choose(g, [g.find('p1', 'hand', SC.sunday)]);
    expect(charIds(g)).toEqual([SC.sunday, ME].sort());
    expect(donOf(g, 'p1').deck).toBe(8);
  });

  it('only [Baroque Works] with cost 3 or less: Mr.9 (cost 4) and Gordon are not offered', () => {
    const g = def([SC.sunday, SC.mr9c4, SC.g1]);
    accept(g);
    payDon(g, 1);
    expect(choiceCards(g)).toEqual([SC.sunday]);
  });

  it('"You may": declining returns no DON!! and plays nothing', () => {
    const g = def([SC.sunday]);
    decline(g);
    expect(charIds(g)).toEqual([ME]);
    expect(donOf(g, 'p1').deck).toBe(7);
  });

  it('"up to 1": paying and choosing none plays nothing (DON!! is spent)', () => {
    const g = def([SC.sunday]);
    accept(g);
    payDon(g, 1);
    chooseNone(g);
    expect(charIds(g)).toEqual([ME]);
    expect(donOf(g, 'p1').deck).toBe(8);
  });

  it('with no DON!! on the field the cost cannot be paid: nothing is played', () => {
    const g = def([SC.sunday], { active: 0, rested: 0 });
    if (offered(g, 'p1')) decline(g);
    expect(charIds(g)).toEqual([ME]);
  });

  it("Q&A: a Mr.1 played by this effect cannot use [On Your Opponent's Attack] in the same attack", () => {
    const g = def([ME]);
    accept(g);
    payDon(g, 1);
    choose(g, [g.find('p1', 'hand', ME)]);
    expect(charIds(g)).toEqual([ME, ME]);
    expect(offered(g, 'p1')).toBe(false);
    expect(donOf(g, 'p1').deck).toBe(8);
  });

  it('the played Character can be declared as a blocker (it is in play before blocks)', () => {
    const g = def([SC.sunday]);
    accept(g);
    payDon(g, 1);
    choose(g, [g.find('p1', 'hand', SC.sunday)]);
    expect(
      g
        .legal()
        .some((a) => a.type === 'block' && a.blocker === g.find('p1', 'characters', SC.sunday)),
    ).toBe(true);
  });

  it('[Once Per Turn]: the second attack of the turn does not offer it again', () => {
    const g = def([SC.sunday, SC.g1]);
    decline(g);
    passBlock(g);
    passCounter(g);
    expect(decision(g)?.kind).toBe('main');
    attack(g, g.find('p2', 'characters', SC.c3), g.leader('p1'));
    // declined the first time, so it is still unused: offered again
    expect(offered(g, 'p1')).toBe(true);
    accept(g);
    payDon(g, 1);
    choose(g, [g.find('p1', 'hand', SC.sunday)]);
    passBlock(g);
    passCounter(g);
    attack(g, g.find('p2', 'characters', SC.c2), g.leader('p1'));
    expect(offered(g, 'p1')).toBe(false);
  });
});
void act;
void mine;
