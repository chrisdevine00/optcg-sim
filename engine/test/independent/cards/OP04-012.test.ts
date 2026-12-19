/**
 * OP04-012 Nefeltari Cobra (Character, Red, cost 2, 0 power, Counter +1000, {Alabasta}).
 * "[Your Turn] All of your [Alabasta] type Characters other than this Character gain +1000 power."
 * Scenery: ST01-009 Vivi (4000, {Alabasta}), ST37-004 Chopper (6000, {Alabasta}), OP01-023 Marco
 * (5000, not {Alabasta}).
 */
import { describe, expect, it } from 'vitest';
import type { PlayerSpec } from '@optcg/engine';
import { act, myTurn, SC, side, theirTurn, rested } from './helpers-op04-ind-g1.ts';

const COBRA = 'OP04-012';

function mine(p1: Partial<PlayerSpec> = {}, p2: Partial<PlayerSpec> = {}) {
  return myTurn(side(SC.luffy, SC.c1, p1), side(SC.croc, SC.mohji, p2));
}
const pw = (g: ReturnType<typeof mine>, p: 'p1' | 'p2', card: string, nth = 0) =>
  g.power(g.find(p, 'characters', card, nth));

describe('OP04-012 Cobra: [Your Turn] other {Alabasta} Characters gain +1000', () => {
  it('on my turn an {Alabasta} Character gets +1000 (4000 -> 5000)', () => {
    const g = mine({ characters: [COBRA, SC.alaC2] });
    expect(pw(g, 'p1', SC.alaC2)).toBe(5000);
  });

  it('"all": every other {Alabasta} Character gets it', () => {
    const g = mine({ characters: [COBRA, SC.alaC2, SC.alaC4] });
    expect(pw(g, 'p1', SC.alaC2)).toBe(5000);
    expect(pw(g, 'p1', SC.alaC4)).toBe(7000);
  });

  it('Cobra itself is excluded: it stays at 0 power', () => {
    const g = mine({ characters: [COBRA, SC.alaC2] });
    expect(pw(g, 'p1', COBRA)).toBe(0);
  });

  it('a Character that is not {Alabasta} gets nothing', () => {
    const g = mine({ characters: [COBRA, SC.c3] });
    expect(pw(g, 'p1', SC.c3)).toBe(5000);
  });

  it('it works on rested {Alabasta} Characters too', () => {
    const g = mine({ characters: [COBRA, rested(SC.alaC2)] });
    expect(pw(g, 'p1', SC.alaC2)).toBe(5000);
  });

  it('[Your Turn]: on the opponent’s turn there is no bonus', () => {
    const g = theirTurn(
      side(SC.luffy, SC.c1, { characters: [COBRA, SC.alaC2] }),
      side(SC.croc, SC.mohji),
    );
    expect(pw(g as never, 'p1', SC.alaC2)).toBe(4000);
  });

  it('the bonus appears again on my next turn', () => {
    const g = mine({ characters: [COBRA, SC.alaC2] });
    act(g, { type: 'endTurn' });
    expect(pw(g, 'p1', SC.alaC2)).toBe(4000);
    act(g, { type: 'endTurn' });
    expect(pw(g, 'p1', SC.alaC2)).toBe(5000);
  });

  it('the opponent’s {Alabasta} Characters do not get it', () => {
    const g = mine({ characters: [COBRA] }, { characters: [SC.alaC2] });
    expect(pw(g, 'p2', SC.alaC2)).toBe(4000);
  });

  it('two Cobras: each gives the other +1000 (1000 each) and a third {Alabasta} gets +2000', () => {
    const g = mine({ characters: [COBRA, COBRA, SC.alaC2] });
    expect(pw(g, 'p1', COBRA, 0)).toBe(1000);
    expect(pw(g, 'p1', COBRA, 1)).toBe(1000);
    expect(pw(g, 'p1', SC.alaC2)).toBe(6000);
  });

  it('without Cobra on the field there is no bonus', () => {
    const g = mine({ characters: [SC.alaC2] });
    expect(pw(g, 'p1', SC.alaC2)).toBe(4000);
  });
});
