/**
 * OP-06.26 (owner, 2026-12-21): an official erratum changes OP06-034 Hyouzou's type from {Fish-Man}
 * to {Merfolk} (a data change, cards/overrides/OP06-034.json). Cards reading {Fish-Man} alone no
 * longer see him; cards reading {Fish-Man} or {Merfolk} still do. OP06-024 Ikaros Much no longer
 * needs to exclude him by name: he is not a {Fish-Man}.
 */
import { describe, expect, it } from 'vitest';
import { cards } from '../fixtures/index.ts';
import { endCounter, expectDecision, pick, play, V } from './helpers.ts';
import { counterStep, useCounter } from './helpers-luffyace.ts';
import { at, canPick, FISH3, FISH_LEADER } from './helpers-eb04g1.ts';
import { FM_LEADER, mine } from './helpers-op14g2.ts';

const HYOUZOU = 'OP06-034';

describe('OP06-034 Hyouzou is {Merfolk} (official erratum, owner 2026-12-21)', () => {
  it('the card data lists {Merfolk}, not {Fish-Man}', () => {
    expect(cards()(HYOUZOU)!.types).toEqual(['Merfolk']);
  });

  it('EB04-020 Shark Brick Fist ({Fish-Man} only): Hyouzou is not offered', () => {
    const g = counterStep({
      leader: FISH_LEADER,
      hand: ['EB04-020'],
      characters: [
        { card: FISH3, rested: true },
        { card: HYOUZOU, rested: true },
      ],
      costArea: { active: 1, rested: 0 },
    });
    useCounter(g, 'EB04-020');
    expectDecision(g, 'choose', 'p1');
    expect(canPick(g, at(g, 'p1', 'characters', HYOUZOU))).toBe(false);
    expect(canPick(g, at(g, 'p1', 'characters', FISH3))).toBe(true);
    pick(g, [g.leader('p1')]);
    expect(canPick(g, at(g, 'p1', 'characters', HYOUZOU))).toBe(false);
    pick(g, [at(g, 'p1', 'characters', FISH3)]);
    endCounter(g);
  });

  it('OP14-057 ({Fish-Man} or {Merfolk}): Hyouzou still gains +1000', () => {
    const g = mine(FM_LEADER, { hand: ['OP14-057'], characters: [HYOUZOU, V.c2] });
    play(g, 'OP14-057');
    expect(g.power(g.find('p1', 'characters', HYOUZOU))).toBe(7000);
    expect(g.power(g.find('p1', 'characters', V.c2))).toBe(4000);
  });
});
