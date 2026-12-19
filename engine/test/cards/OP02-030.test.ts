/** OP02-030 Kouzuki Oden. */
import { describe, expect, it } from 'vitest';
import { BLUE, don, none, V } from './helpers.ts';
import {
  candidates,
  choose,
  kind,
  mk,
  offeredAb,
  activate,
  RED,
  rested,
} from './helpers-op08g2.ts';
import { koByEffect } from './helpers-op14g4.ts';

const ID = 'OP02-030';
const NEKO = 'OP02-038'; // green {Land of Wano}, cost 3
const TOKI = 'OP02-031'; // green {Land of Wano}, cost 1
const INU = 'OP02-027'; // green {Land of Wano}, cost 3

describe('OP02-030 Kouzuki Oden', () => {
  it('[Activate: Main] [Once Per Turn] rests 3 DON!! and sets this Character as active', () => {
    const g = mk(RED, { characters: [rested(ID)] });
    const oden = g.find('p1', 'characters', ID);
    activate(g, oden, 'set-active');
    expect(g.card(oden).rested).toBe(false);
    expect(don(g, 'p1')).toMatchObject({ active: 7, rested: 3 });
    expect(offeredAb(g, oden, 'set-active')).toBe(false); // once per turn
  });

  it('cannot be activated with fewer than 3 active DON!!', () => {
    const g = mk(RED, { characters: [rested(ID)], costArea: { active: 2, rested: 5 } });
    expect(offeredAb(g, g.find('p1', 'characters', ID), 'set-active')).toBe(false);
  });

  it('can be paid while Oden is already active (reading R18): the 3 DON!! are rested', () => {
    const g = mk(RED, { characters: [ID] });
    activate(g, g.find('p1', 'characters', ID), 'set-active');
    expect(don(g, 'p1')).toMatchObject({ active: 7, rested: 3 });
    expect(g.card(g.find('p1', 'characters', ID)).rested).toBe(false);
  });

  it('[On K.O.]: plays a green {Land of Wano} Character with a cost of exactly 3 from the deck, then shuffles (Q28)', () => {
    const g = mk(RED, { characters: [ID], deck: [BLUE, TOKI, NEKO, V.c3, INU] });
    koByEffect(g, 'p1', ID);
    expect(kind(g)).toBe('choose');
    expect(candidates(g).sort()).toEqual(
      [g.find('p1', 'deck', NEKO), g.find('p1', 'deck', INU)].sort(),
    );
    choose(g, g.find('p1', 'deck', NEKO));
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([NEKO]);
    expect(g.eventsOfType('Shuffled').length).toBeGreaterThan(0);
  });

  it('the deck is shuffled even when no Character is played (Q29)', () => {
    const g = mk(RED, { characters: [ID], deck: [BLUE, TOKI, V.c3] });
    koByEffect(g, 'p1', ID);
    none(g); // the deck is searched in secret, so the pick is asked even with no match
    expect(g.zone('p1', 'characters')).toEqual([]);
    expect(g.eventsOfType('Shuffled').length).toBeGreaterThan(0);
  });
});
