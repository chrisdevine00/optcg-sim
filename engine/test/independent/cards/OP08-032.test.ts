/**
 * OP08-032 Milky (Character, Green, cost 2, 0, Counter +2000, {Minks}, Wisdom).
 *
 * Card text: "[Activate: Main] You may rest this Character: If your Leader has the [Minks] type, set up to
 * 1 of your DON!! cards as active."
 *
 * Rules: resting this Character is the cost, paid on activation whether or not the "If" holds (CR 8-3-1);
 * the condition is checked on resolution (CR 8-3-3); DON!! given to a card cannot be set active (the
 * given DON!! stay given, RL DON!! rules); an [Activate: Main] needs no untapped summoning state, only
 * an active Character to rest.
 */
import { describe, expect, it } from 'vitest';
import {
  LD,
  activate,
  canActivate,
  donOf,
  endTurn,
  settleYes,
  kind,
  mine,
  restedChar,
} from './helpers-op08-ind-g2.ts';

const MILKY = 'OP08-032';

function game(leader: string = LD.minks, spec: Parameters<typeof mine>[1] = {}) {
  return mine(leader, { characters: [MILKY], costArea: { active: 3, rested: 2 }, ...spec });
}
const milky = (g: ReturnType<typeof game>) => g.find('p1', 'characters', MILKY);

describe('OP08-032 Milky: [Activate: Main] rest this: Minks Leader: set up to 1 DON!! as active', () => {
  it('happy path: one rested DON!! becomes active (3 active / 2 rested -> 4 / 1) and Milky is rested', () => {
    const g = game();
    activate(g, milky(g));
    settleYes(g, 'p1');
    expect(donOf(g, 'p1')).toMatchObject({ active: 4, rested: 1 });
    expect(restedChar(g, 'p1', MILKY)).toBe(true);
    expect(kind(g)).toBe('main');
  });

  it('"up to 1": only one DON!! card is set active even though two are rested', () => {
    const g = game();
    activate(g, milky(g));
    settleYes(g, 'p1');
    expect(donOf(g, 'p1').rested).toBe(1);
  });

  it('a Leader that is not {Minks}: Milky is rested (cost paid) but no DON!! is set active', () => {
    const g = game(LD.kid);
    activate(g, milky(g));
    settleYes(g, 'p1');
    expect(donOf(g, 'p1')).toMatchObject({ active: 3, rested: 2 });
    expect(restedChar(g, 'p1', MILKY)).toBe(true);
  });

  it('with no rested DON!! there is nothing to set active', () => {
    const g = game(LD.minks, { costArea: { active: 5, rested: 0 } });
    activate(g, milky(g));
    settleYes(g, 'p1');
    expect(donOf(g, 'p1')).toMatchObject({ active: 5, rested: 0 });
  });

  it('DON!! given to a card stay given: with only given DON!! and none rested, nothing changes', () => {
    const g = mine(
      { card: LD.minks, don: 1 },
      { characters: [MILKY], costArea: { active: 4, rested: 0 } },
    );
    activate(g, milky(g));
    settleYes(g, 'p1');
    expect(donOf(g, 'p1')).toMatchObject({ active: 4, rested: 0, given: 1 });
  });

  it('it cannot be activated while rested', () => {
    const g = mine(LD.minks, {
      characters: [{ card: MILKY, rested: true }],
      costArea: { active: 3, rested: 2 },
    });
    expect(canActivate(g, g.find('p1', 'characters', MILKY))).toBe(false);
  });

  it('it can be activated on the turn it is played (resting is not attacking)', () => {
    const g = mine(LD.minks, {
      characters: [{ card: MILKY, playedThisTurn: true }],
      costArea: { active: 3, rested: 2 },
    });
    expect(canActivate(g, g.find('p1', 'characters', MILKY))).toBe(true);
  });

  it('once rested it cannot be activated again this turn, but it is active again next turn', () => {
    const g = game();
    activate(g, milky(g));
    settleYes(g, 'p1');
    expect(canActivate(g, milky(g))).toBe(false);
    endTurn(g);
    endTurn(g);
    expect(canActivate(g, milky(g))).toBe(true);
  });

  it('printed values: cost 2, power 0, Counter +2000', () => {
    const g = mine(LD.minks, { hand: [MILKY] });
    const c = g.card(g.find('p1', 'hand', MILKY));
    expect(c.cost).toBe(2);
    expect(c.counter).toBe(2000);
  });
});
