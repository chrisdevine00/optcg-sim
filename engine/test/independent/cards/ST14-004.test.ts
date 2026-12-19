/**
 * ST14-004 Jinbe (Black Character, cost 3, 4000, Counter +1000, {Fish-Man}/{The Sun Pirates}).
 * "[Activate:Main] [Once Per Turn] Up to 1 of your black "Straw Hat Crew" type Characters gains +2
 *  cost until the end of your opponent's next turn."
 */
import { describe, expect, it } from 'vitest';
import {
  abilities,
  activate,
  at,
  canActivate,
  choices,
  chooseNone,
  costOf,
  endTurn,
  kind,
  LDR,
  mk,
  offeredCards,
  pick,
  S,
  SH,
  act,
  idle,
} from './helpers-st10-14-ind-g2.ts';

const J = 'ST14-004';
const board = (mine: string[], opp: string[] = []) =>
  mk({ leader: LDR.black, characters: [J, ...mine] }, { characters: opp });

describe('ST14-004 Jinbe', () => {
  it('gives the chosen black Straw Hat Crew Character +2 cost', () => {
    const g = board([SH.c5]);
    activate(g, at(g, 'p1', 'characters', J));
    pick(g, at(g, 'p1', 'characters', SH.c5));
    expect(costOf(g, at(g, 'p1', 'characters', SH.c5))).toBe(7);
  });

  it('only black Straw Hat Crew Characters are offered (not a red Straw Hat Crew, a black Navy, nor Jinbe)', () => {
    const g = board([SH.c5, S.c1, SH.navy2]);
    activate(g, at(g, 'p1', 'characters', J));
    expect(offeredCards(g)).toEqual([SH.c5]);
  });

  it("the opponent's black Straw Hat Crew Characters are not offered", () => {
    const g = board([SH.c5], [SH.c3]);
    activate(g, at(g, 'p1', 'characters', J));
    expect(choices(g)).toEqual([at(g, 'p1', 'characters', SH.c5)]);
  });

  it('"up to 1": may choose nothing', () => {
    const g = board([SH.c5, SH.c6]);
    activate(g, at(g, 'p1', 'characters', J));
    chooseNone(g);
    expect(costOf(g, at(g, 'p1', 'characters', SH.c5))).toBe(5);
    expect(costOf(g, at(g, 'p1', 'characters', SH.c6))).toBe(6);
  });

  it('only one Character gets the bonus', () => {
    const g = board([SH.c5, SH.c6]);
    activate(g, at(g, 'p1', 'characters', J));
    pick(g, at(g, 'p1', 'characters', SH.c5));
    expect(costOf(g, at(g, 'p1', 'characters', SH.c6))).toBe(6);
  });

  it('[Once Per Turn]: it cannot be activated a second time in the same turn', () => {
    const g = board([SH.c5]);
    activate(g, at(g, 'p1', 'characters', J));
    pick(g, at(g, 'p1', 'characters', SH.c5));
    expect(canActivate(g, at(g, 'p1', 'characters', J))).toBe(false);
    expect(abilities(g, at(g, 'p1', 'characters', J))).toEqual([]);
  });

  it('it costs no DON!! and does not rest Jinbe', () => {
    const g = board([SH.c5]);
    activate(g, at(g, 'p1', 'characters', J));
    pick(g, at(g, 'p1', 'characters', SH.c5));
    expect(g.card(at(g, 'p1', 'characters', J)).rested).toBe(false);
  });

  it("lasts through the opponent's next turn, and is gone when my next turn starts", () => {
    const g = board([SH.c5]);
    activate(g, at(g, 'p1', 'characters', J));
    pick(g, at(g, 'p1', 'characters', SH.c5));
    endTurn(g);
    expect(kind(g)).toBe('main'); // the opponent's Main Phase
    expect(costOf(g, at(g, 'p1', 'characters', SH.c5))).toBe(7);
    act(g, { type: 'endTurn' });
    expect(idle(g, 'p1')).toBe(true);
    expect(costOf(g, at(g, 'p1', 'characters', SH.c5))).toBe(5);
  });

  it('the once-per-turn limit resets: Jinbe can be used again on my next turn', () => {
    const g = board([SH.c5]);
    activate(g, at(g, 'p1', 'characters', J));
    pick(g, at(g, 'p1', 'characters', SH.c5));
    endTurn(g);
    act(g, { type: 'endTurn' });
    expect(canActivate(g, at(g, 'p1', 'characters', J))).toBe(true);
  });
});
