/** OP08-032 Milky. */
import { describe, expect, it } from 'vitest';
import { don, expectDecision, option, setMost } from './helpers.ts';
import { activate, kind, mk, MINKS_L, offeredAb, RED, rested } from './helpers-op08g2.ts';

const ID = 'OP08-032';
const AB = 'activate';
const board = (leader: string, milky: object | string = ID) =>
  mk(leader, { characters: [milky as string], costArea: { active: 2, rested: 3 } });

describe('OP08-032 Milky', () => {
  it('[Activate: Main] rest this: with a {Minks} Leader, set up to 1 of your DON!! as active', () => {
    const g = board(MINKS_L);
    activate(g, g.find('p1', 'characters', ID), AB);
    expect(g.card(g.find('p1', 'characters', ID)).rested).toBe(true);
    setMost(g);
    expect(don(g, 'p1')).toMatchObject({ active: 3, rested: 2 });
  });

  it('"up to 1": may set none', () => {
    const g = board(MINKS_L);
    activate(g, g.find('p1', 'characters', ID), AB);
    const d = expectDecision(g, 'choose', 'p1');
    option(g, d.options![d.options!.length - 1]!.id); // None
    expect(don(g, 'p1')).toMatchObject({ active: 2, rested: 3 });
  });

  it('without a {Minks} Leader the cost is paid and nothing is set (the If follows the colon)', () => {
    const g = board(RED);
    expect(offeredAb(g, g.find('p1', 'characters', ID), AB)).toBe(true);
    activate(g, g.find('p1', 'characters', ID), AB);
    expect(g.card(g.find('p1', 'characters', ID)).rested).toBe(true);
    expect(kind(g)).toBe('main');
    expect(don(g, 'p1')).toMatchObject({ active: 2, rested: 3 });
  });

  it('cannot be activated while rested', () => {
    const g = board(MINKS_L, rested(ID));
    expect(offeredAb(g, g.find('p1', 'characters', ID), AB)).toBe(false);
  });
});
