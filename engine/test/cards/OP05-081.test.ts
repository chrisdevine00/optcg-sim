/** OP05-081 One-Legged Toy Soldier. */
import { describe, expect, it } from 'vitest';
import { activate, mk, offeredAb, pick, V } from './helpers-op05g3.ts';

const ID = 'OP05-081';
const start = (p2 = [V.c4, V.c1]) => mk({ characters: [ID] }, { characters: p2 });

describe('OP05-081 One-Legged Toy Soldier', () => {
  it('[Activate: Main] trash this Character: -3 cost to up to 1 opponent Character this turn', () => {
    const g = start();
    activate(g, g.find('p1', 'characters', ID), 'activate');
    expect(g.zone('p1', 'characters')).toHaveLength(0);
    expect(g.zone('p1', 'trash').map((c) => c.card)).toEqual([ID]);
    pick(g, [g.find('p2', 'characters', V.c4)]);
    expect(g.card(g.find('p2', 'characters', V.c4)).cost).toBe(1);
    expect(g.card(g.find('p2', 'characters', V.c1)).cost).toBe(1);
  });
  it('lasts only this turn', () => {
    const g = start();
    activate(g, g.find('p1', 'characters', ID), 'activate');
    pick(g, [g.find('p2', 'characters', V.c4)]);
    g.act({ type: 'endTurn' });
    g.act({ type: 'endTurn' });
    expect(g.card(g.find('p2', 'characters', V.c4)).cost).toBe(4);
  });
  it('"up to 1": may choose nobody (the Character is still trashed)', () => {
    const g = start();
    activate(g, g.find('p1', 'characters', ID), 'activate');
    g.act({ type: 'done' });
    expect(g.zone('p1', 'trash')).toHaveLength(1);
    expect(g.card(g.find('p2', 'characters', V.c4)).cost).toBe(4);
  });
  it('can be activated the turn it is played (no [DON!!] or rest cost)', () => {
    const g = mk({ characters: [{ card: ID, playedThisTurn: true }] }, { characters: [V.c4] });
    expect(offeredAb(g, g.find('p1', 'characters', ID), 'activate')).toBe(true);
  });
});
