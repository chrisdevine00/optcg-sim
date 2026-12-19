/** OP07-074 Monda. */
import { describe, expect, it } from 'vitest';
import { addMost, don, expectDecision, option, trash } from './helpers.ts';
import { activate, FOXY_L, ids, mk, offeredAb } from './helpers-op07g3.ts';

const ID = 'OP07-074';
const start = (leader: string) =>
  mk({ leader, characters: [ID], costArea: { active: 2, rested: 0 } });

describe('OP07-074 Monda', () => {
  it('[Activate: Main] trash this Character: with a {Foxy Pirates} Leader adds 1 DON!! from the DON!! deck, rested', () => {
    const g = start(FOXY_L);
    activate(g, g.find('p1', 'characters', ID), 'activate');
    addMost(g);
    expect(ids(g, 'p1', 'characters')).toEqual([]);
    expect(trash(g, 'p1')).toEqual([ID]);
    expect(don(g, 'p1')).toMatchObject({ active: 2, rested: 1 });
    expect(don(g, 'p1').deck).toBe(7);
  });

  it('"up to 1": the DON!! may be left in the deck (Monda is still trashed)', () => {
    const g = start(FOXY_L);
    activate(g, g.find('p1', 'characters', ID), 'activate');
    const d = expectDecision(g, 'choose', 'p1');
    option(g, d.options!.at(-1)!.id);
    expect(trash(g, 'p1')).toEqual([ID]);
    expect(don(g, 'p1').rested).toBe(0);
  });

  it('with another Leader Monda is trashed (the cost) and nothing is added', () => {
    const g = start('ST03-001');
    activate(g, g.find('p1', 'characters', ID), 'activate');
    expect(trash(g, 'p1')).toEqual([ID]);
    expect(don(g, 'p1')).toMatchObject({ active: 2, rested: 0 });
    expectDecision(g, 'main', 'p1');
  });

  it('is offered on the field only', () => {
    const g = mk({ leader: FOXY_L, hand: [ID] });
    expect(offeredAb(g, g.leader('p1'), 'activate')).toBe(false);
    expect(g.legal().some((a) => a.type === 'activate')).toBe(false);
  });
});
