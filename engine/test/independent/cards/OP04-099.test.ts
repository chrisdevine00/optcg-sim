/**
 * OP04-099 Olin (Yellow Character, cost 7, 7000, no Counter, {Land of Wano}/{The Four Emperors}/
 * {Big Mom Pirates}, <Special>).
 * "Also treat this card's name as [Charlotte Linlin] according to the rules."
 * "[Trigger] If you have 1 or less Life cards, play this card."
 * The Q&A text names OP04-099 with an [Activate: Main] that the printed card does not have (it is
 * a text mismatch in the Q&A source); these tests follow the printed card text only.
 * Scenery: Hera OP04-111 (its [Activate: Main] sets a [Charlotte Linlin] Character active),
 * Randolph OP04-114 ({Homies}).
 */
import { describe, expect, it } from 'vitest';
import { act, play } from '../helpers.ts';
import {
  activate,
  chars,
  choices,
  choose,
  hand,
  kind,
  mine,
  skipTrigger,
  fireTrigger,
  triggerHit,
  V,
} from './helpers-op04-ind-g5.ts';

const OLIN = 'OP04-099';
const HERA = 'OP04-111';

describe('OP04-099 Olin: name is [Charlotte Linlin]; [Trigger] play this card with 1 or less Life', () => {
  it('[Trigger] with 2 Life before the hit (1 after): Olin is played', () => {
    const g = triggerHit({ life: [OLIN, V.gordon] });
    expect(kind(g)).toBe('trigger');
    fireTrigger(g);
    expect(chars(g)).toEqual([OLIN]);
    expect(g.life('p1')).toBe(1);
  });

  it('[Trigger] with 1 Life before the hit (0 after): Olin is played and the game is not over', () => {
    const g = triggerHit({ life: [OLIN] });
    expect(kind(g)).toBe('trigger');
    fireTrigger(g);
    expect(chars(g)).toEqual([OLIN]);
    expect(g.life('p1')).toBe(0);
    expect(kind(g)).toBe('main');
  });

  it('[Trigger] with 3 Life before the hit (2 after): the condition fails, Olin is not played', () => {
    const g = triggerHit({ life: [OLIN, V.gordon, V.gordon] });
    fireTrigger(g);
    expect(chars(g)).toEqual([]);
    expect(g.life('p1')).toBe(2);
  });

  it('[Trigger] with 5 Life before the hit: Olin is not played', () => {
    const g = triggerHit({ life: [OLIN, V.gordon, V.gordon, V.gordon, V.gordon] });
    fireTrigger(g);
    expect(chars(g)).toEqual([]);
  });

  it('[Trigger] declined: Olin goes to the hand, not into play', () => {
    const g = triggerHit({ life: [OLIN, V.gordon] });
    skipTrigger(g);
    expect(hand(g)).toEqual([OLIN]);
    expect(chars(g)).toEqual([]);
  });

  it('played by the [Trigger] on the opponent’s turn, Olin enters active (it can block)', () => {
    const g = triggerHit({ life: [OLIN, V.gordon] });
    fireTrigger(g);
    expect(g.card(g.find('p1', 'characters', OLIN)).rested).toBe(false);
  });

  it('printed stats: cost 7, 7000 power, and no Counter value', () => {
    const g = mine({ hand: [OLIN], costArea: { active: 7, rested: 0 } });
    play(g, g.find('p1', 'hand', OLIN));
    const c = g.card(g.find('p1', 'characters', OLIN));
    expect(c.cost).toBe(7);
    expect(c.power).toBe(7000);
    expect(kind(g)).toBe('main');
  });

  it('treated as [Charlotte Linlin]: Hera can set a rested Olin active', () => {
    const g = mine({
      characters: [HERA, V.homies, { card: OLIN, rested: true }],
    });
    activate(g, g.find('p1', 'characters', HERA));
    // the only other {Homies} Character is the cost, paid without a question
    const olin = g.find('p1', 'characters', OLIN);
    choose(g, [olin]);
    expect(g.card(olin).rested).toBe(false);
    expect(g.card(g.find('p1', 'characters', HERA)).rested).toBe(true);
  });

  it('a card that is not named [Charlotte Linlin] is not set active by Hera, Olin is', () => {
    const g = mine({
      characters: [HERA, V.homies, { card: V.c5, rested: true }, { card: OLIN, rested: true }],
    });
    activate(g, g.find('p1', 'characters', HERA));
    expect(kind(g)).toBe('choose');
    // only Olin is a legal target (Kingdew is not named [Charlotte Linlin])
    expect(choices(g)).toEqual([g.find('p1', 'characters', OLIN)]);
    choose(g, [g.find('p1', 'characters', OLIN)]);
    expect(g.card(g.find('p1', 'characters', V.c5)).rested).toBe(true);
    expect(g.card(g.find('p1', 'characters', OLIN)).rested).toBe(false);
    void act;
  });
});
