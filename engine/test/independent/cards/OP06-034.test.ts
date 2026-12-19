/**
 * OP06-034 Hyouzou (Character, Green, cost 4, 6000, no Counter, type Fish-Man).
 *
 * Card text: "[Activate:Main] [Once Per Turn] Rest up to 1 of your opponent's Characters with a cost
 * of 4 or less and this Character gains +1000 power during this turn. Then, add 1 card from the
 * top of your Life cards to your hand."
 *
 * Rules: [Once Per Turn] (CR 10-2-13); "up to 1" (CR 8-4-4-1); "cost of 4 or less" is inclusive;
 * the Life card goes to hand without damage; "during this turn" ends at the end of the turn.
 */
import { describe, expect, it } from 'vitest';
import { endTurn } from '../helpers.ts';
import { activate, canActivate, choiceCards, choose, chooseNone } from './kit.ts';
import { handOf, lifeOf, myTurn, restedOf, SC, side } from './helpers-op06-ind-g2.ts';
import type { PlayerSpec } from '@optcg/engine';

const HY = 'OP06-034';

function game(p1: Partial<PlayerSpec> = {}, p2: Partial<PlayerSpec> = {}) {
  return myTurn(
    side(SC.luffy, SC.sunny, { characters: [HY], life: [SC.c1, SC.c2, SC.c3, SC.c4], ...p1 }),
    side(SC.croc, SC.c1, { characters: [SC.c4, SC.c5, SC.c2], ...p2 }),
  );
}
const hy = (g: ReturnType<typeof game>) => g.find('p1', 'characters', HY);

describe('OP06-034 Hyouzou: [Activate:Main] [Once Per Turn] rest an opposing Character (cost <= 4), +1000, add a Life card to hand', () => {
  it('happy path: rests a cost-4 Character, Hyouzou becomes 7000, the top Life card goes to hand', () => {
    const g = game();
    activate(g, hy(g));
    choose(g, [g.find('p2', 'characters', SC.c4)]);
    expect(restedOf(g, 'p2', SC.c4)).toBe(true);
    expect(g.power(hy(g))).toBe(7000);
    expect(g.life('p1')).toBe(3);
    expect(handOf(g)).toEqual([SC.c1]);
    expect(lifeOf(g)).toEqual([SC.c2, SC.c3, SC.c4]);
  });

  it('only Characters with cost 4 or less are offered (the cost-5 one is not)', () => {
    const g = game();
    activate(g, hy(g));
    expect(choiceCards(g)).toEqual([SC.c2, SC.c4].sort());
    chooseNone(g);
  });

  it('"up to 1": only the chosen Character is rested', () => {
    const g = game();
    activate(g, hy(g));
    choose(g, [g.find('p2', 'characters', SC.c2)]);
    expect(restedOf(g, 'p2', SC.c2)).toBe(true);
    expect(restedOf(g, 'p2', SC.c4)).toBe(false);
    expect(restedOf(g, 'p2', SC.c5)).toBe(false);
  });

  it('choosing none still gives +1000 and adds the Life card ("Then")', () => {
    const g = game();
    activate(g, hy(g));
    chooseNone(g);
    expect(g.power(hy(g))).toBe(7000);
    expect(g.life('p1')).toBe(3);
    expect(handOf(g)).toEqual([SC.c1]);
  });

  it('[Once Per Turn]: a second activation in the same turn is not offered', () => {
    const g = game();
    activate(g, hy(g));
    choose(g, [g.find('p2', 'characters', SC.c4)]);
    expect(canActivate(g, hy(g))).toBe(false);
  });

  it("the +1000 lasts only this turn: back to 6000 on the opponent's turn", () => {
    const g = game();
    activate(g, hy(g));
    choose(g, [g.find('p2', 'characters', SC.c4)]);
    endTurn(g);
    expect(g.power(hy(g))).toBe(6000);
  });

  it('with no Life cards the rest and the +1000 still happen and nothing is added', () => {
    const g = game({ life: [] });
    activate(g, hy(g));
    choose(g, [g.find('p2', 'characters', SC.c4)]);
    expect(restedOf(g, 'p2', SC.c4)).toBe(true);
    expect(g.power(hy(g))).toBe(7000);
    expect(handOf(g)).toEqual([]);
  });

  it('there is no rest cost: a rested Hyouzou can still activate', () => {
    const g = game({ characters: [{ card: HY, rested: true }] });
    activate(g, hy(g));
    choose(g, [g.find('p2', 'characters', SC.c4)]);
    expect(restedOf(g, 'p2', SC.c4)).toBe(true);
    expect(g.power(hy(g))).toBe(7000);
  });

  it('the Leader is not a target of the rest', () => {
    const g = game();
    activate(g, hy(g));
    expect(choiceCards(g)).not.toContain(SC.croc);
    chooseNone(g);
    expect(g.card(g.leader('p2')).rested).toBe(false);
  });
});
