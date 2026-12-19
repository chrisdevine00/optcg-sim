/**
 * ST14-011 Heracles (Black Character, cost 1, 2000, Counter +2000, {Bowin Island}).
 * "[Activate:Main] You may rest this Character: Up to 1 of your black "Straw Hat Crew" type Characters
 *  gains +2 cost until the end of your opponent's next turn."
 * Official Q&A (ST14-017 / the +1 cost Leader): cost bonuses apply to Characters on the field only.
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  activate,
  at,
  canActivate,
  choices,
  chooseNone,
  costOf,
  endTurn,
  idle,
  isRested,
  kind,
  LDR,
  mk,
  offeredCards,
  pick,
  S,
  SH,
} from './helpers-st10-14-ind-g2.ts';

const H = 'ST14-011';
const board = (mine: (string | { card: string; rested?: boolean })[], opp: string[] = []) =>
  mk({ leader: LDR.black, characters: [H, ...mine] }, { characters: opp });

describe('ST14-011 Heracles', () => {
  it('rests itself and gives a black Straw Hat Crew Character +2 cost', () => {
    const g = board([SH.c5]);
    activate(g, at(g, 'p1', 'characters', H));
    expect(isRested(g, at(g, 'p1', 'characters', H))).toBe(true);
    pick(g, at(g, 'p1', 'characters', SH.c5));
    expect(costOf(g, at(g, 'p1', 'characters', SH.c5))).toBe(7);
  });

  it('offers only black Straw Hat Crew Characters of mine', () => {
    const g = board([SH.c5, SH.navy2, S.c1], [SH.c3]);
    activate(g, at(g, 'p1', 'characters', H));
    expect(offeredCards(g)).toEqual([SH.c5]);
  });

  it('cannot be activated while rested', () => {
    const g = mk({ leader: LDR.black, characters: [{ card: H, rested: true }, SH.c5] }, {});
    expect(canActivate(g, at(g, 'p1', 'characters', H))).toBe(false);
  });

  it('"up to 1": choosing nothing still rests Heracles', () => {
    const g = board([SH.c5]);
    activate(g, at(g, 'p1', 'characters', H));
    chooseNone(g);
    expect(isRested(g, at(g, 'p1', 'characters', H))).toBe(true);
    expect(costOf(g, at(g, 'p1', 'characters', SH.c5))).toBe(5);
  });

  it('only one Character gets +2', () => {
    const g = board([SH.c5, SH.c6]);
    activate(g, at(g, 'p1', 'characters', H));
    pick(g, at(g, 'p1', 'characters', SH.c5));
    expect(costOf(g, at(g, 'p1', 'characters', SH.c6))).toBe(6);
  });

  it('there is no once-per-turn limit, but a rested Heracles cannot repeat it the same turn', () => {
    const g = board([SH.c5]);
    activate(g, at(g, 'p1', 'characters', H));
    pick(g, at(g, 'p1', 'characters', SH.c5));
    expect(canActivate(g, at(g, 'p1', 'characters', H))).toBe(false);
  });

  it("lasts through the opponent's next turn and then ends", () => {
    const g = board([SH.c5]);
    activate(g, at(g, 'p1', 'characters', H));
    pick(g, at(g, 'p1', 'characters', SH.c5));
    endTurn(g);
    expect(kind(g)).toBe('main');
    expect(costOf(g, at(g, 'p1', 'characters', SH.c5))).toBe(7);
    act(g, { type: 'endTurn' });
    expect(idle(g, 'p1')).toBe(true);
    expect(costOf(g, at(g, 'p1', 'characters', SH.c5))).toBe(5);
  });

  it('two bonuses on the same Character stack (+4) with Jinbe', () => {
    const g = mk({ leader: LDR.black, characters: [H, 'ST14-004', SH.c5] }, {});
    activate(g, at(g, 'p1', 'characters', H));
    pick(g, at(g, 'p1', 'characters', SH.c5));
    activate(g, at(g, 'p1', 'characters', 'ST14-004'));
    pick(g, at(g, 'p1', 'characters', SH.c5));
    expect(costOf(g, at(g, 'p1', 'characters', SH.c5))).toBe(9);
    void choices;
  });

  it('has no draw effect: the hand and deck are untouched even when an 8-cost Character results', () => {
    const g = mk(
      { leader: LDR.black, characters: [H, SH.c6], hand: [S.c1], deck: [S.c5, S.c4] },
      {},
    );
    activate(g, at(g, 'p1', 'characters', H));
    pick(g, at(g, 'p1', 'characters', SH.c6));
    expect(g.zone('p1', 'hand')).toHaveLength(1);
    expect(g.zone('p1', 'deck')).toHaveLength(2);
  });
});
