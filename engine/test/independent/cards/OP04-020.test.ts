/**
 * OP04-020 Issho (Leader, Green/Black, 5000, 4 Life, {Navy}).
 * "[DON!! x1] [Your Turn] Give all of your opponent's Characters -1 cost.
 *  [End of Your Turn] (1) (You may rest the specified number of DON!! cards in your cost area.):
 *  Set up to 1 of your Characters with a cost of 5 or less as active."
 * Q&A (QA-OP04): the (1) may be paid with a DON!! that another [End of Your Turn] effect changed.
 * Rules: [DON!! x1] needs 1+ DON!! given to this Leader; [Your Turn] means only on my turn.
 */
import { describe, expect, it } from 'vitest';
import type { PlayerSpec } from '@optcg/engine';
import {
  accept,
  chooseNone,
  choose,
  choices,
  decline,
  decision,
  don,
  endTurn,
  kind,
  myTurn,
  offered,
  placed,
  rested,
  SC,
  side,
  board,
} from './helpers-op04-ind-g1.ts';

const ISSHO = 'OP04-020';

function game(p1: Partial<PlayerSpec> = {}, p2: Partial<PlayerSpec> = {}, withDon = 1) {
  return myTurn(
    side(withDon ? (placed(ISSHO, { don: withDon }) as never) : ISSHO, SC.c1, {
      costArea: { active: 3, rested: 0 },
      ...p1,
    }),
    side(SC.croc, SC.mohji, { characters: [SC.c3, SC.c1], ...p2 }),
  );
}
const cost = (g: ReturnType<typeof game>, p: 'p1' | 'p2', card: string) =>
  g.card(g.find(p, 'characters', card)).cost;

describe('OP04-020 Issho: [DON!! x1][Your Turn] -1 cost to opposing Characters; [End of Your Turn] untap', () => {
  it('with 1 DON!! on the Leader, each opposing Character has -1 cost on my turn', () => {
    const g = game();
    expect(cost(g, 'p2', SC.c3)).toBe(2); // Marco printed 3
    expect(cost(g, 'p2', SC.c1)).toBe(0); // Sunny-Kun printed 1
  });

  it('[DON!! x1]: with no DON!! on the Leader there is no cost reduction', () => {
    const g = game({}, {}, 0);
    expect(cost(g, 'p2', SC.c3)).toBe(3);
  });

  it('my own Characters are not reduced', () => {
    const g = game({ characters: [SC.c3] });
    expect(cost(g, 'p1', SC.c3)).toBe(3);
  });

  it('it only applies on my turn: during the opponent’s turn their cost is printed again', () => {
    const g = game({ costArea: { active: 3, rested: 0 } });
    endTurn(g);
    if (kind(g) === 'optional') decline(g);
    expect(decision(g)?.player).toBe('p2');
    expect(cost(g, 'p2', SC.c3)).toBe(3);
  });

  it('[End of Your Turn]: pay 1 DON!!, a rested Character with cost 5 is set active', () => {
    const g = game({ characters: [rested(SC.c5)] });
    endTurn(g);
    expect(offered(g, 'p1')).toBe(true);
    accept(g);
    choose(g, [g.find('p1', 'characters', SC.c5)]);
    expect(g.card(g.find('p1', 'characters', SC.c5)).rested).toBe(false);
    expect(don(g, 'p1').rested).toBe(1);
  });

  it('"cost of 5 or less": a cost 6 Character is not offered, cost 5 and 3 are', () => {
    const g = game({ characters: [rested(SC.c6), rested(SC.c5), rested(SC.c3)] });
    endTurn(g);
    accept(g);
    const names = choices(g)
      .map((i) => g.card(i).card)
      .sort();
    expect(names).toEqual([SC.c3, SC.c5].sort());
    chooseNone(g);
  });

  it('"you may": declining pays nothing and the Character stays rested', () => {
    const g = game({ characters: [rested(SC.c3)] });
    endTurn(g);
    expect(offered(g, 'p1')).toBe(true);
    decline(g);
    expect(g.card(g.find('p1', 'characters', SC.c3)).rested).toBe(true);
    expect(don(g, 'p1').rested).toBe(0);
  });

  it('"up to 1": only one of two rested Characters is set active', () => {
    const g = game({ characters: [rested(SC.c3), rested(SC.c4)] });
    endTurn(g);
    accept(g);
    choose(g, [g.find('p1', 'characters', SC.c3)]);
    expect(g.card(g.find('p1', 'characters', SC.c3)).rested).toBe(false);
    expect(g.card(g.find('p1', 'characters', SC.c4)).rested).toBe(true);
  });

  it('only my Characters are offered, not the opponent’s rested ones', () => {
    const g = game({ characters: [rested(SC.c3)] }, { characters: [rested(SC.c2)] });
    endTurn(g);
    accept(g);
    expect(choices(g)).toEqual([g.find('p1', 'characters', SC.c3)]);
    chooseNone(g);
    expect(board(g, 'p2')).toContain(SC.c2);
  });

  it('the [End of Your Turn] effect does not need DON!! on the Leader (only the first effect has [DON!! x1])', () => {
    const g = game({ characters: [rested(SC.c3)] }, {}, 0);
    endTurn(g);
    expect(offered(g, 'p1')).toBe(true);
    accept(g);
    choose(g, [g.find('p1', 'characters', SC.c3)]);
    expect(g.card(g.find('p1', 'characters', SC.c3)).rested).toBe(false);
  });

  it('cost (1): with no active DON!! the effect is not usable', () => {
    const g = game({ characters: [rested(SC.c3)], costArea: { active: 0, rested: 3 } });
    endTurn(g);
    expect(offered(g, 'p1')).toBe(false);
    expect(g.card(g.find('p1', 'characters', SC.c3)).rested).toBe(true);
  });
});
