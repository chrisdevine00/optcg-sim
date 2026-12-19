/**
 * OP08-107 Nitro (Yellow Character, cost 1, 2000, Counter +1000, {Big Mom Pirates}/{Homies}).
 * "[Activate: Main] You may rest this Character: Up to 1 of your [Charlotte Pudding] cards gains
 *  +2000 power during this turn."
 * Scenery: OP12-071 Charlotte Pudding (Character, cost 1, 2000), OP08-058 Charlotte Pudding (Leader, 5000).
 */
import { describe, expect, it } from 'vitest';
import {
  abilities,
  activate,
  canActivate,
  choices,
  choose,
  mine,
  V,
  LD,
} from './helpers-op08-ind-g4.ts';
import type { TestGame } from '../../fixtures/index.ts';

const NITRO = 'OP08-107';
const PUDDING = 'OP12-071';
const nitro = (g: TestGame) => g.find('p1', 'characters', NITRO);

describe('OP08-107 Nitro: [Activate: Main] rest this Character: +2000 power to a [Charlotte Pudding] this turn', () => {
  it('rests Nitro and gives a Charlotte Pudding Character +2000 power', () => {
    const g = mine({ characters: [NITRO, PUDDING, V.c3] });
    activate(g, nitro(g));
    choose(g, [g.find('p1', 'characters', PUDDING)]);
    expect(g.card(nitro(g)).rested).toBe(true);
    expect(g.power(g.find('p1', 'characters', PUDDING))).toBe(4000);
  });

  it('only [Charlotte Pudding] cards are offered (not other Characters, not Nitro)', () => {
    const g = mine({ characters: [NITRO, PUDDING, V.c3] });
    activate(g, nitro(g));
    expect(choices(g)).toEqual([g.find('p1', 'characters', PUDDING)]);
  });

  it('a Leader named [Charlotte Pudding] is a [Charlotte Pudding] card too', () => {
    const g = mine({ characters: [NITRO, V.c3] }, {}, LD.pudding);
    activate(g, nitro(g));
    expect(choices(g)).toEqual([g.leader('p1')]);
    choose(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(7000);
  });

  it('the +2000 lasts this turn only: gone on the opponent’s turn', () => {
    const g = mine({ characters: [NITRO, PUDDING] });
    activate(g, nitro(g));
    choose(g, [g.find('p1', 'characters', PUDDING)]);
    g.act({ type: 'endTurn' });
    expect(g.power(g.find('p1', 'characters', PUDDING))).toBe(2000);
  });

  it('an already rested Nitro cannot pay the rest cost: not offered', () => {
    const g = mine({ characters: [{ card: NITRO, rested: true }, PUDDING] });
    expect(canActivate(g, nitro(g))).toBe(false);
    expect(abilities(g, nitro(g))).toEqual([]);
  });

  it('there is no [Once Per Turn]: resting is the only limit (Nitro stays rested, no second use)', () => {
    const g = mine({ characters: [NITRO, PUDDING] });
    activate(g, nitro(g));
    choose(g, [g.find('p1', 'characters', PUDDING)]);
    expect(canActivate(g, nitro(g))).toBe(false);
  });

  it('CR 3-7-4 only limits attacks: Nitro played this turn can still be activated', () => {
    const g = mine({ characters: [{ card: NITRO, playedThisTurn: true }, PUDDING] });
    expect(canActivate(g, nitro(g))).toBe(true);
  });

  it('two Charlotte Puddings: only the chosen one is boosted', () => {
    const g = mine({ characters: [NITRO, PUDDING, PUDDING] });
    activate(g, nitro(g));
    choose(g, [g.find('p1', 'characters', PUDDING, 0)]);
    expect(g.power(g.find('p1', 'characters', PUDDING, 0))).toBe(4000);
    expect(g.power(g.find('p1', 'characters', PUDDING, 1))).toBe(2000);
  });
});
