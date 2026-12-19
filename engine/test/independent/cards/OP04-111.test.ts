/**
 * OP04-111 Hera (Yellow Character, cost 5, 3000, Counter +1000, {Big Mom Pirates}/{Homies},
 * <Special>).
 * "[Activate: Main] You may trash 1 of your [Homies] type Characters other than this Character and
 * rest this Character: Set up to 1 of your [Charlotte Linlin] Characters as active."
 * "[Trigger] Play this card."
 * The official Q&A (Rush and a cost reduction) concerns a different Hera text and does not apply to
 * this printed card. Scenery: Randolph OP04-114 ({Homies}, 7000), Bobbin OP03-103 (not Homies),
 * Linlin OP03-114 (named [Charlotte Linlin], cost 10), Marco OP01-023.
 */
import { describe, expect, it } from 'vitest';
import { act } from '../helpers.ts';
import {
  abilities,
  accept,
  canActivate,
  chars,
  choices,
  choose,
  chooseNone,
  fireTrigger,
  hand,
  kind,
  mine,
  skipTrigger,
  skipUnusable,
  trash,
  triggerHit,
  V,
} from './helpers-op04-ind-g5.ts';

const HERA = 'OP04-111';
const LIN = V.linlin;
const rested = (card: string) => ({ card, rested: true });

function start(g: ReturnType<typeof mine>) {
  const h = g.find('p1', 'characters', HERA);
  act(g, { type: 'activate', card: h, ability: abilities(g, h)[0]! });
  skipUnusable(g, 'p1');
  if (kind(g) === 'optional') accept(g);
}
const isRested = (g: ReturnType<typeof mine>, c: string) =>
  g.card(g.find('p1', 'characters', c)).rested;

describe('OP04-111 Hera: [Activate: Main] trash another {Homies} and rest this: set a [Charlotte Linlin] active; [Trigger] play', () => {
  it('trashes the {Homies} Character, rests Hera, sets the rested Linlin active', () => {
    const g = mine({ characters: [HERA, V.homies, rested(LIN)] });
    start(g);
    choose(g, [g.find('p1', 'characters', LIN)]);
    expect(isRested(g, LIN)).toBe(false);
    expect(isRested(g, HERA)).toBe(true);
    expect(trash(g)).toEqual([V.homies]);
    expect(kind(g)).toBe('main');
  });

  it('Hera cannot trash herself: with no other {Homies} Character it cannot be activated', () => {
    const g = mine({ characters: [HERA, rested(LIN)] });
    const h = g.find('p1', 'characters', HERA);
    if (canActivate(g, h)) {
      start(g);
      if (kind(g) === 'choose') chooseNone(g);
    }
    expect(chars(g)).toContain(HERA);
    expect(isRested(g, LIN)).toBe(true);
    expect(isRested(g, HERA)).toBe(false);
  });

  it('a Character that is not {Homies} cannot pay: Bobbin alone is no cost', () => {
    const g = mine({ characters: [HERA, V.bmp2, rested(LIN)] });
    const h = g.find('p1', 'characters', HERA);
    if (canActivate(g, h)) {
      start(g);
      if (kind(g) === 'choose') chooseNone(g);
    }
    expect(chars(g)).toContain(V.bmp2);
    expect(isRested(g, LIN)).toBe(true);
  });

  it('a rested Hera cannot pay "rest this Character": no activation', () => {
    const g = mine({ characters: [rested(HERA), V.homies, rested(LIN)] });
    const h = g.find('p1', 'characters', HERA);
    if (canActivate(g, h)) {
      start(g);
      if (kind(g) === 'choose') chooseNone(g);
    }
    expect(chars(g)).toContain(V.homies);
    expect(isRested(g, LIN)).toBe(true);
  });

  it('only a Character named [Charlotte Linlin] is a target', () => {
    const g = mine({ characters: [HERA, V.homies, rested(LIN), rested(V.c5)] });
    start(g);
    expect(choices(g)).toEqual([g.find('p1', 'characters', LIN)]);
  });

  it('"up to 1": choosing nobody still pays the cost (Homies trashed, Hera rested)', () => {
    const g = mine({ characters: [HERA, V.homies, rested(LIN)] });
    start(g);
    chooseNone(g);
    expect(isRested(g, LIN)).toBe(true);
    expect(isRested(g, HERA)).toBe(true);
    expect(trash(g)).toEqual([V.homies]);
  });

  it('the cost is chosen among {Homies} Characters: with two, only the chosen one is trashed', () => {
    const g = mine({ characters: [HERA, V.homies, 'OP03-100', rested(LIN)] });
    start(g);
    const k = kind(g);
    expect(k).toBe('choose');
    choose(g, [g.find('p1', 'characters', 'OP03-100')]);
    if (choices(g).length) choose(g, [g.find('p1', 'characters', LIN)]);
    expect(trash(g)).toEqual(['OP03-100']);
    expect(chars(g)).toContain(V.homies);
  });

  it('an already active Linlin: nothing to change, the cost is still paid', () => {
    const g = mine({ characters: [HERA, V.homies, LIN] });
    start(g);
    if (kind(g) === 'choose') choose(g, [g.find('p1', 'characters', LIN)]);
    expect(isRested(g, LIN)).toBe(false);
    expect(isRested(g, HERA)).toBe(true);
  });

  it('[Trigger] play this card: Hera enters play', () => {
    const g = triggerHit({ life: [HERA, V.gordon] });
    fireTrigger(g);
    expect(chars(g)).toEqual([HERA]);
    expect(g.card(g.find('p1', 'characters', HERA)).rested).toBe(false);
  });

  it('[Trigger] declined: Hera goes to hand', () => {
    const g = triggerHit({ life: [HERA, V.gordon] });
    skipTrigger(g);
    expect(hand(g)).toEqual([HERA]);
    expect(chars(g)).toEqual([]);
  });
});
