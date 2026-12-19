/** OP04-061 Tom. */
import { describe, expect, it } from 'vitest';
import { addMost, don, expectDecision, option, trash } from './helpers.ts';
import { activate } from './helpers-w3s.ts';
import { AKP_LEADER, ids, mk, WS_LEADER } from './helpers-op04g3.ts';

const ID = 'OP04-061';
const start = (leader: string) => mk({ leader, characters: [ID] }, undefined, 2);

describe('OP04-061 Tom', () => {
  it('[Activate: Main] trash this Character: with a {Water Seven} Leader, adds 1 DON!! from the DON!! deck, rested', () => {
    const g = start(WS_LEADER);
    activate(g, g.find('p1', 'characters', ID), 'activate');
    addMost(g);
    expect(ids(g, 'p1', 'characters')).toEqual([]);
    expect(trash(g, 'p1')).toEqual([ID]);
    expect(don(g, 'p1')).toMatchObject({ active: 2, rested: 1, deck: 7 });
  });

  it('"up to 1": the DON!! may be left in the deck (Tom is still trashed)', () => {
    const g = start(WS_LEADER);
    activate(g, g.find('p1', 'characters', ID), 'activate');
    const d = expectDecision(g, 'choose', 'p1');
    option(g, d.options!.at(-1)!.id);
    expect(trash(g, 'p1')).toEqual([ID]);
    expect(don(g, 'p1').rested).toBe(0);
  });

  it('with a Leader that is not {Water Seven}, Tom is trashed (the cost) and nothing is added', () => {
    const g = start(AKP_LEADER);
    activate(g, g.find('p1', 'characters', ID), 'activate');
    expect(trash(g, 'p1')).toEqual([ID]);
    expect(don(g, 'p1')).toMatchObject({ active: 2, rested: 0 });
    expectDecision(g, 'main', 'p1');
  });

  it('is offered from the field only', () => {
    const g = mk({ leader: WS_LEADER, hand: [ID] });
    // (the Leader, OP03-058 Iceburg, has an [Activate: Main] of its own since it was scripted)
    expect(
      g.legal().some((a) => a.type === 'activate' && a.card === g.find('p1', 'hand', ID)),
    ).toBe(false);
  });
});
