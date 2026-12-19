/** EB01-048 Laboon (Animal). */
import { describe, expect, it } from 'vitest';
import { expectDecision, none, pick, V } from './helpers.ts';
import { activate, canPick, mk, offeredAb, RED_LEADER } from './helpers-eb01g2.ts';

const ID = 'EB01-048';

describe('EB01-048 Laboon', () => {
  it('[Activate: Main] rest this Character: -4 cost on an opposing Character this turn', () => {
    const g = mk({ leader: RED_LEADER, characters: [ID] }, { characters: [V.c7, V.c3] });
    activate(g, g.find('p1', 'characters', ID), 'activate');
    pick(g, [g.find('p2', 'characters', V.c7)]);
    expect(g.card(g.find('p2', 'characters', V.c7)).cost).toBe(3);
    expect(g.card(g.find('p2', 'characters', V.c3)).cost).toBe(3);
    expect(g.card(g.find('p1', 'characters', ID)).rested).toBe(true);
  });

  it('only opposing Characters can be chosen; "up to 1" allows none', () => {
    const g = mk({ leader: RED_LEADER, characters: [ID, V.c3] }, { characters: [V.c3] });
    activate(g, g.find('p1', 'characters', ID), 'activate');
    expect(canPick(g, g.find('p1', 'characters', V.c3))).toBe(false);
    expect(canPick(g, g.find('p2', 'characters', V.c3))).toBe(true);
    none(g);
    expect(g.card(g.find('p2', 'characters', V.c3)).cost).toBe(3);
    expectDecision(g, 'main', 'p1');
  });

  it('the cost can go below 0 for the comparison (a cost-3 Character becomes -1): it is still a cost-0-or-less target', () => {
    const g = mk({ leader: RED_LEADER, characters: [ID] }, { characters: [V.c3] });
    activate(g, g.find('p1', 'characters', ID), 'activate');
    pick(g, [g.find('p2', 'characters', V.c3)]);
    expect(g.card(g.find('p2', 'characters', V.c3)).cost).toBeLessThanOrEqual(0);
  });

  it('not offered while rested', () => {
    const g = mk(
      { leader: RED_LEADER, characters: [{ card: ID, rested: true }] },
      { characters: [V.c3] },
    );
    expect(offeredAb(g, g.find('p1', 'characters', ID), 'activate')).toBe(false);
  });

  it('two Laboons each lower a Character (no once-per-turn limit); the cost shown stops at 0', () => {
    const g = mk({ leader: RED_LEADER, characters: [ID, ID] }, { characters: [V.c7] });
    activate(g, g.find('p1', 'characters', ID, 0), 'activate');
    pick(g, [g.find('p2', 'characters', V.c7)]);
    activate(g, g.find('p1', 'characters', ID, 1), 'activate');
    pick(g, [g.find('p2', 'characters', V.c7)]);
    expect(g.card(g.find('p2', 'characters', V.c7)).cost).toBe(0);
  });
});
