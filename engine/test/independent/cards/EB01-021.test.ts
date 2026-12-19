/**
 * EB01-021 Hannyabal (Leader, Blue/Purple, 5000, 4 Life, {Impel Down}).
 *
 * Card text (cards/data):
 *   "[End of Your Turn] You may return 1 of your [Impel Down] type Characters with a cost of 2 or
 *    more to the owner's hand: Add up to 1 DON!! card from your DON!! deck and set it as active."
 *
 * Q&A Q7: with no cards in the DON!! deck the Character can still be returned (the effect is
 * usable, the DON!! just cannot be added).
 * Scenery: OP02-088 Sphinx (cost 4, {Animal}/{Impel Down}), OP02-053 Crocodile (cost 5, {Impel Down}),
 * OP02-084 Blugori (cost 1, {Animal}/{Impel Down}).
 */
import { describe, expect, it } from 'vitest';
import {
  accept,
  atMain,
  C,
  choose,
  chooseIfAsked,
  decline,
  don,
  endTurn,
  inst,
  kind,
  LD,
  myTurn,
  offered,
  pickCount,
  side,
  T,
} from './helpers-eb01-ind-g1.ts';

const ME = LD.hannyabal;

function field(chars: string[], costArea = { active: 3, rested: 2 }, donDeck?: number) {
  return myTurn(
    side(ME, C.gordon, {
      characters: chars,
      costArea,
      hand: [],
      ...(donDeck === undefined ? {} : { donDeck }),
    }),
    side(LD.kaido, C.mohji),
  );
}

describe('EB01-021 Hannyabal [End of Your Turn]', () => {
  it('returns an Impel Down Character (cost 4) to hand and adds 1 DON!! from the DON!! deck as ACTIVE', () => {
    const g = field([T.animalImpel4]);
    const sphinx = inst(g, 'p1', 'characters', T.animalImpel4);
    endTurn(g);
    expect(offered(g, 'p1')).toBe(true);
    accept(g);
    chooseIfAsked(g, [sphinx]);
    pickCount(g, 1);
    expect(g.zone('p1', 'characters')).toHaveLength(0);
    expect(g.zone('p1', 'hand').map((c) => c.card)).toEqual([T.animalImpel4]);
    expect(don(g, 'p1')).toMatchObject({ deck: 4, active: 4, rested: 2 });
  });

  it('cost 2 or more: a cost-1 Impel Down Character is not a valid cost', () => {
    const g = field([T.animal1, T.animalImpel4]);
    const sphinx = inst(g, 'p1', 'characters', T.animalImpel4);
    endTurn(g);
    accept(g);
    // Only Sphinx qualifies, so the engine may pay with it without asking.
    chooseIfAsked(g, [sphinx]);
    expect(g.zone('p1', 'hand').map((c) => c.card)).toEqual([T.animalImpel4]);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([T.animal1]);
  });

  it('only {Impel Down} Characters: a cost-3 Character of another type is not valid', () => {
    const g = field([C.c3, T.impel5]);
    const croc = inst(g, 'p1', 'characters', T.impel5);
    endTurn(g);
    accept(g);
    chooseIfAsked(g, [croc]);
    expect(g.zone('p1', 'hand').map((c) => c.card)).toEqual([T.impel5]);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([C.c3]);
  });

  it('with two valid Characters the player chooses which one returns', () => {
    const g = field([T.animalImpel4, T.impel5]);
    endTurn(g);
    accept(g);
    choose(g, [inst(g, 'p1', 'characters', T.impel5)]);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([T.animalImpel4]);
    expect(g.zone('p1', 'hand').map((c) => c.card)).toEqual([T.impel5]);
  });

  it('"You may": declining returns nothing and adds no DON!!', () => {
    const g = field([T.animalImpel4]);
    endTurn(g);
    decline(g);
    expect(g.zone('p1', 'characters')).toHaveLength(1);
    expect(don(g, 'p1')).toMatchObject({ deck: 5, active: 3 });
  });

  it('"up to 1": the return is paid, but 0 DON!! may be added', () => {
    const g = field([T.animalImpel4]);
    const sphinx = inst(g, 'p1', 'characters', T.animalImpel4);
    endTurn(g);
    accept(g);
    chooseIfAsked(g, [sphinx]);
    pickCount(g, 0);
    expect(g.zone('p1', 'hand').map((c) => c.card)).toEqual([T.animalImpel4]);
    expect(don(g, 'p1')).toMatchObject({ deck: 5, active: 3 });
  });

  it('no valid Character (only a cost-1 Impel Down one): nothing is offered', () => {
    const g = field([T.animal1]);
    endTurn(g);
    expect(offered(g, 'p1')).toBe(false);
    expect(don(g, 'p1').deck).toBe(5);
    expect(atMain(g, 'p2')).toBe(true);
  });

  it('Q7: with an empty DON!! deck the Character can still be returned (no DON!! is added)', () => {
    const g = field([T.animalImpel4], { active: 5, rested: 5 }, 0);
    expect(don(g, 'p1').deck).toBe(0);
    endTurn(g);
    expect(offered(g, 'p1')).toBe(true);
    const sphinx = inst(g, 'p1', 'characters', T.animalImpel4);
    accept(g);
    chooseIfAsked(g, [sphinx]);
    expect(g.zone('p1', 'hand').map((c) => c.card)).toEqual([T.animalImpel4]);
    expect(don(g, 'p1')).toMatchObject({ deck: 0, active: 5, rested: 5 });
  });

  it('the DON!! is added only when the effect is used: ending the turn with the effect unused leaves the DON!! deck alone', () => {
    const g = field([]);
    endTurn(g);
    expect(kind(g)).toBe('main');
    expect(don(g, 'p1').deck).toBe(5);
  });
});
