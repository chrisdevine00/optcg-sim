/** OP06-117 The Ark Maxim. */
import { describe, expect, it } from 'vitest';
import { expectDecision, pick, PLAIN_BLUE, V } from './helpers.ts';
import { activate, ENEL_L, mk, names, offeredAb } from './helpers-op06g4.ts';

const ID = 'OP06-117';
const ENEL_CHAR = 'OP05-100'; // [Enel], {Sky Island}, cost 7

const board = (p1: Parameters<typeof mk>[0] = {}) =>
  mk(
    { leader: ENEL_L, stage: ID, costArea: { active: 3, rested: 0 }, ...p1 },
    { characters: [V.c1, V.c2, V.c3] },
  );

describe('OP06-117 The Ark Maxim', () => {
  it('[Activate: Main]: rests this Stage and your Enel Leader, then K.O.s all opponent Characters with cost 2 or less', () => {
    const g = board();
    const stage = g.find('p1', 'stage', ID);
    activate(g, stage, 'activate');
    expectDecision(g, 'main');
    expect(names(g, 'p2', 'characters')).toEqual([V.c3]);
    expect(g.card(stage).rested).toBe(true);
    expect(g.card(g.leader('p1')).rested).toBe(true);
  });
  it('an [Enel] Character can be the one rested', () => {
    const g = board({ leader: PLAIN_BLUE, characters: [ENEL_CHAR] });
    activate(g, g.find('p1', 'stage', ID), 'activate');
    // a single candidate is taken without a choice
    expect(g.card(g.find('p1', 'characters', ENEL_CHAR)).rested).toBe(true);
    expect(g.card(g.leader('p1')).rested).toBe(false);
    expect(names(g, 'p2', 'characters')).toEqual([V.c3]);
  });
  it('with an Enel Leader and an Enel Character you choose which is rested', () => {
    const g = board({ characters: [ENEL_CHAR] });
    activate(g, g.find('p1', 'stage', ID), 'activate');
    pick(g, [g.find('p1', 'characters', ENEL_CHAR)]);
    expect(g.card(g.leader('p1')).rested).toBe(false);
    expect(names(g, 'p2', 'characters')).toEqual([V.c3]);
  });
  it('is not offered without an [Enel] card', () => {
    const g = board({ leader: PLAIN_BLUE, characters: [V.c1] });
    expect(offeredAb(g, g.find('p1', 'stage', ID), 'activate')).toBe(false);
  });
  it('is not offered when the [Enel] is rested', () => {
    const g = board({ leader: { card: ENEL_L, rested: true } });
    expect(offeredAb(g, g.find('p1', 'stage', ID), 'activate')).toBe(false);
  });
  it('is not offered when the Stage is rested', () => {
    const g = board({ stage: { card: ID, rested: true } });
    expect(offeredAb(g, g.find('p1', 'stage', ID), 'activate')).toBe(false);
  });
  it('K.O.s every opponent Character with cost 2 or less and leaves your own', () => {
    const g = mk(
      { leader: ENEL_L, stage: ID, costArea: { active: 3, rested: 0 }, characters: [V.c1] },
      { characters: [V.c1, V.c2, V.c3] },
    );
    activate(g, g.find('p1', 'stage', ID), 'activate');
    expect(names(g, 'p1', 'characters')).toEqual([V.c1]);
    expect(names(g, 'p2', 'characters')).toEqual([V.c3]);
  });
});
