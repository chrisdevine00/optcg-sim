/** OP08-016 Dr.Hiriluk. */
import { describe, expect, it } from 'vitest';
import { V } from './helpers.ts';
import { activate, CHOPPER_L, mk, offeredAb, RED } from './helpers-op08g2.ts';

const ID = 'OP08-016';
const CHOPPER = 'ST01-006'; // [Tony Tony.Chopper], 1000 power
const start = (leader: string) =>
  mk(leader, { characters: [ID, CHOPPER, V.c1] }, { characters: [V.c1] });

describe('OP08-016 Dr.Hiriluk', () => {
  it('[Activate: Main] rest this: with a [Tony Tony.Chopper] Leader, your [Tony Tony.Chopper] Characters gain +2000 this turn', () => {
    const g = start(CHOPPER_L);
    activate(g, g.find('p1', 'characters', ID), 'activate');
    expect(g.card(g.find('p1', 'characters', ID)).rested).toBe(true);
    expect(g.power(g.find('p1', 'characters', CHOPPER))).toBe(3000);
    expect(g.power(g.find('p1', 'characters', V.c1))).toBe(3000); // another name: untouched
    expect(g.power(g.find('p2', 'characters', V.c1))).toBe(3000);
    g.act({ type: 'endTurn' });
    expect(g.power(g.find('p1', 'characters', CHOPPER))).toBe(1000);
  });

  it('with another Leader the cost is paid and nothing happens (the If follows the colon)', () => {
    const g = start(RED);
    expect(offeredAb(g, g.find('p1', 'characters', ID), 'activate')).toBe(true);
    activate(g, g.find('p1', 'characters', ID), 'activate');
    expect(g.card(g.find('p1', 'characters', ID)).rested).toBe(true);
    expect(g.power(g.find('p1', 'characters', CHOPPER))).toBe(1000);
  });

  it('reading R9: the Chopper Leader itself is not boosted', () => {
    const g = start(CHOPPER_L);
    const base = g.power(g.leader('p1'));
    activate(g, g.find('p1', 'characters', ID), 'activate');
    expect(g.power(g.leader('p1'))).toBe(base);
  });

  it('cannot be activated while rested', () => {
    const g = mk(CHOPPER_L, { characters: [{ card: ID, rested: true }] });
    expect(offeredAb(g, g.find('p1', 'characters', ID), 'activate')).toBe(false);
  });
});
