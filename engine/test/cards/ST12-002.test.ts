/** ST12-002 Kuina. */
import { describe, expect, it } from 'vitest';
import { pick, V } from './helpers.ts';
import {
  activate,
  canPick,
  damageGame,
  LEADER,
  mk,
  offeredAb,
  zoneIds,
} from './helpers-st1214g2.ts';

const ID = 'ST12-002';

describe('ST12-002 Kuina', () => {
  it('[Activate: Main] rest this Character: rests up to 1 opponent Character with a cost of 4 or less', () => {
    const g = mk({ characters: [ID] }, { characters: [V.c4, V.c5] });
    const k = g.find('p1', 'characters', ID);
    activate(g, k, 'activate');
    expect(g.card(k).rested).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c4))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c5))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c4)]);
    expect(g.card(g.find('p2', 'characters', V.c4)).rested).toBe(true);
  });

  it('"up to 1": the rest cost is paid even when nothing is chosen', () => {
    const g = mk({ characters: [ID] }, { characters: [V.c4] });
    const k = g.find('p1', 'characters', ID);
    activate(g, k, 'activate');
    g.act({ type: 'done' });
    expect(g.card(k).rested).toBe(true);
    expect(g.card(g.find('p2', 'characters', V.c4)).rested).toBe(false);
  });

  it('is not offered while Kuina is rested', () => {
    const g = mk({ characters: [{ card: ID, rested: true }] }, { characters: [V.c4] });
    expect(offeredAb(g, g.find('p1', 'characters', ID), 'activate')).toBe(false);
  });

  it('[Trigger]: plays this card', () => {
    const g = damageGame(ID, { leader: LEADER });
    g.act({ type: 'trigger', activate: true });
    expect(zoneIds(g, 'p1', 'characters')).toEqual([ID]);
    expect(zoneIds(g, 'p1', 'hand')).toEqual([]);
  });
});
