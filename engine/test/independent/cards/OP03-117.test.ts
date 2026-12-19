/**
 * OP03-117 Napoleon (Yellow Character, cost 3, 3000, Counter +1000, <Slash>, {Big Mom Pirates}/{Homies}).
 * "[Activate: Main] You may rest this Character: Up to 1 of your [Charlotte Linlin] cards gains
 *  +1000 power until the start of your next turn."
 * "[Trigger] Play this card."
 * Official Q&A: "your [Charlotte Linlin]" means both your Leader and your Characters with that name.
 * Scenery: ST07-001 is the Leader [Charlotte Linlin] (5000); ST20-005 is the Character [Charlotte
 * Linlin] (7000, Yellow); ST04-001 is a Leader that is not Linlin.
 */
import { describe, expect, it } from 'vitest';
import type { TestGame } from '../../fixtures/index.ts';
import {
  activate,
  canActivate,
  chars,
  drive,
  fireTrigger,
  hand,
  LD,
  mine,
  offeredCards,
  skipTrigger,
  triggerHit,
  V,
} from './helpers-op03-ind-g5.ts';
import { choose } from './kit.ts';

const NAP = 'OP03-117';
const LIN = 'ST20-005';
const nap = (g: TestGame) => g.find('p1', 'characters', NAP);

function game(leader: string = LD.linlin, p1: object = {}) {
  return mine({ characters: [NAP], ...p1 }, {}, leader);
}

describe('OP03-117 Napoleon: [Activate: Main] rest: a [Charlotte Linlin] gets +1000 until your next turn', () => {
  it('Q&A: your Leader [Charlotte Linlin] gains +1000 (5000 -> 6000) and Napoleon is rested', () => {
    const g = game();
    activate(g, nap(g));
    choose(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(6000);
    expect(g.card(nap(g)).rested).toBe(true);
  });

  it('Q&A: a Character [Charlotte Linlin] gains +1000 too (7000 -> 8000)', () => {
    const g = game(LD.akp, { characters: [NAP, LIN] });
    activate(g, nap(g));
    choose(g, [g.find('p1', 'characters', LIN)]);
    expect(g.power(g.find('p1', 'characters', LIN))).toBe(8000);
  });

  it('only [Charlotte Linlin] cards are offered: other Characters and a non-Linlin Leader are not', () => {
    const g = game(LD.linlin, { characters: [NAP, LIN, V.c3] });
    activate(g, nap(g));
    const cards = offeredCards(g);
    expect(cards).toContain(LIN);
    expect(cards).not.toContain(V.c3);
    expect(cards).not.toContain(NAP);
  });

  it('a Leader that is not [Charlotte Linlin] gains nothing', () => {
    const g = game(LD.akp);
    if (canActivate(g, nap(g))) {
      activate(g, nap(g));
      drive(g, 'p1');
    }
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('"up to 1": only one of two [Charlotte Linlin] cards gets the bonus', () => {
    const g = game(LD.linlin, { characters: [NAP, LIN] });
    activate(g, nap(g));
    choose(g, [g.find('p1', 'characters', LIN)]);
    expect(g.power(g.find('p1', 'characters', LIN))).toBe(8000);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('lasts until the start of your next turn: still +1000 on the opponent’s turn, gone on yours', () => {
    const g = game();
    activate(g, nap(g));
    choose(g, [g.leader('p1')]);
    g.act({ type: 'endTurn' });
    expect(g.power(g.leader('p1'))).toBe(6000);
    g.act({ type: 'endTurn' });
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('an already rested Napoleon cannot activate (the rest cost cannot be paid)', () => {
    const g = game(LD.linlin, { characters: [{ card: NAP, rested: true }] });
    expect(canActivate(g, nap(g))).toBe(false);
  });

  it('a Napoleon played this turn may still use its [Activate: Main]', () => {
    const g = game(LD.linlin, { characters: [{ card: NAP, playedThisTurn: true }] });
    expect(canActivate(g, nap(g))).toBe(true);
  });

  it('[Trigger] activated: Napoleon is played', () => {
    const g = triggerHit({ life: [NAP, V.gordon, V.gordon] });
    fireTrigger(g);
    expect(chars(g)).toEqual([NAP]);
  });

  it('[Trigger] declined: Napoleon goes to the hand', () => {
    const g = triggerHit({ life: [NAP, V.gordon, V.gordon] });
    skipTrigger(g);
    expect(hand(g)).toEqual([NAP]);
  });
});
