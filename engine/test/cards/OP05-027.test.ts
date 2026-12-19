/** OP05-027 Trafalgar Law. */
import { describe, expect, it } from 'vitest';
import { none, pick, V } from './helpers.ts';
import { activate, canPick, mk } from './helpers-a09g1.ts';

const ID = 'OP05-027';
const start = () => mk({ characters: [ID] }, { characters: [V.c3, V.c4] });

describe('OP05-027 Trafalgar Law', () => {
  it('[Activate: Main]: trash this Character; rests up to 1 opposing Character with a cost of 3 or less', () => {
    const g = start();
    activate(g, g.find('p1', 'characters', ID), 'activate');
    expect(canPick(g, g.find('p2', 'characters', V.c3))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c4))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c3)]);
    expect(g.card(g.find('p2', 'characters', V.c3)).rested).toBe(true);
    expect(g.zone('p1', 'characters')).toHaveLength(0);
    expect(g.zone('p1', 'trash').map((c) => c.card)).toEqual([ID]);
  });

  it('"up to 1": Law is still trashed when nothing is chosen', () => {
    const g = start();
    activate(g, g.find('p1', 'characters', ID), 'activate');
    none(g);
    expect(g.zone('p1', 'characters')).toHaveLength(0);
    expect(g.card(g.find('p2', 'characters', V.c3)).rested).toBe(false);
  });

  it('with no qualifying opposing Character the cost is still paid', () => {
    const g = mk({ characters: [ID] }, { characters: [V.c4] });
    activate(g, g.find('p1', 'characters', ID), 'activate');
    expect(g.zone('p1', 'characters')).toHaveLength(0);
  });

  it('an already rested Character may be chosen (no effect on it)', () => {
    const g = mk({ characters: [ID] }, { characters: [{ card: V.c3, rested: true }] });
    activate(g, g.find('p1', 'characters', ID), 'activate');
    expect(g.zone('p1', 'characters')).toHaveLength(0);
  });
});
