/**
 * ST04-017 Onigashima Island (Stage, Purple, cost 3, {Animal Kingdom Pirates}).
 * "[Activate: Main] You may rest this Stage: If your Leader has the {Animal Kingdom Pirates} type, add up
 *  to 1 DON!! card from your DON!! deck and rest it."
 * Official Q&A: can be activated with no cards in the DON!! deck.
 */
import { describe, expect, it } from 'vitest';
import {
  activate,
  AKP_LEADER,
  canActivate,
  donOf,
  LD,
  pos,
  restedOf,
  run,
} from './helpers-st0109-ind-g3.ts';

const U = 'ST04-017';
const withStage = (p1: Record<string, unknown> = {}) =>
  pos({ leader: AKP_LEADER, stage: U, costArea: { active: 7, rested: 0 }, ...p1 }, {});

describe('ST04-017 Onigashima Island', () => {
  it('{Animal Kingdom Pirates} Leader: adds 1 DON!! from the DON!! deck, rested', () => {
    const g = withStage();
    const stage = g.find('p1', 'stage', U);
    activate(g, stage);
    run(g);
    expect(donOf(g, 'p1')).toMatchObject({ active: 7, rested: 1, deck: 2 });
  });

  it('the Stage is rested by the cost', () => {
    const g = withStage();
    const stage = g.find('p1', 'stage', U);
    activate(g, stage);
    run(g);
    expect(restedOf(g, stage)).toBe(true);
  });

  it('only 1 DON!! is added although more are in the DON!! deck', () => {
    const g = withStage({ costArea: { active: 3, rested: 0 } });
    activate(g, g.find('p1', 'stage', U));
    run(g);
    expect(donOf(g, 'p1').deck).toBe(6);
  });

  it('a rested Stage cannot be activated again', () => {
    const g = withStage();
    const stage = g.find('p1', 'stage', U);
    activate(g, stage);
    run(g);
    expect(canActivate(g, stage)).toBe(false);
  });

  it('a Stage that starts rested cannot be activated', () => {
    const g = withStage({ stage: { card: U, rested: true } });
    expect(canActivate(g, g.find('p1', 'stage', U))).toBe(false);
  });

  it('Leader without the {Animal Kingdom Pirates} type: activation is allowed but adds no DON!!', () => {
    const g = withStage({ leader: LD.luffy });
    const stage = g.find('p1', 'stage', U);
    expect(canActivate(g, stage)).toBe(true);
    activate(g, stage);
    run(g);
    expect(donOf(g, 'p1')).toMatchObject({ active: 7, rested: 0, deck: 3 });
  });

  it('Q&A: with an empty DON!! deck it can be activated and adds nothing', () => {
    const g = withStage({ costArea: { active: 10, rested: 0 } });
    const stage = g.find('p1', 'stage', U);
    expect(canActivate(g, stage)).toBe(true);
    activate(g, stage);
    run(g);
    expect(donOf(g, 'p1')).toMatchObject({ active: 10, rested: 0, deck: 0 });
  });
});
