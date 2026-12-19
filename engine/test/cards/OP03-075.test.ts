/** OP03-075 Galley-La Company (Stage). */
import { describe, expect, it } from 'vitest';
import { addMost, don, expectDecision, option } from './helpers.ts';
import { activate, ICEBURG, mk, OTHER_LEADER, offeredAb } from './helpers-op03g4.ts';

const ID = 'OP03-075';
const start = (leader: string, stage: string | { card: string; rested: boolean } = ID) =>
  mk({ leader, stage, costArea: { active: 2, rested: 0 }, donDeck: 8 });

describe('OP03-075 Galley-La Company', () => {
  it('[Activate: Main] rest this Stage: with [Iceburg] as Leader adds up to 1 DON!! from the DON!! deck, rested', () => {
    const g = start(ICEBURG);
    const stage = g.find('p1', 'stage', ID);
    expect(offeredAb(g, stage, 'activate')).toBe(true);
    activate(g, stage, 'activate');
    addMost(g);
    expect(don(g, 'p1')).toMatchObject({ active: 2, rested: 1, deck: 7 });
    expect(g.card(stage).rested).toBe(true);
  });

  it('"up to 1": the DON!! may be left in the DON!! deck (the Stage is still rested)', () => {
    const g = start(ICEBURG);
    const stage = g.find('p1', 'stage', ID);
    activate(g, stage, 'activate');
    const d = expectDecision(g, 'choose', 'p1');
    option(g, d.options!.at(-1)!.id);
    expect(don(g, 'p1')).toMatchObject({ rested: 0, deck: 8 });
    expect(g.card(stage).rested).toBe(true);
  });

  it('the Leader check is an effect condition: with another Leader the Stage is rested and nothing is added', () => {
    const g = start(OTHER_LEADER);
    const stage = g.find('p1', 'stage', ID);
    activate(g, stage, 'activate');
    expect(g.card(stage).rested).toBe(true);
    expect(don(g, 'p1')).toMatchObject({ active: 2, rested: 0, deck: 8 });
    expectDecision(g, 'main', 'p1');
  });

  it('a rested Stage cannot be activated', () => {
    const g = start(ICEBURG, { card: ID, rested: true });
    expect(offeredAb(g, g.find('p1', 'stage', ID), 'activate')).toBe(false);
  });

  it('with an empty DON!! deck nothing is added', () => {
    const g = mk({ leader: ICEBURG, stage: ID, costArea: { active: 10, rested: 0 }, donDeck: 0 });
    activate(g, g.find('p1', 'stage', ID), 'activate');
    expect(don(g, 'p1')).toMatchObject({ active: 10, rested: 0, deck: 0 });
  });
});
