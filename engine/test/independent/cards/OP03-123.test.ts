/**
 * OP03-123 Charlotte Katakuri (Yellow Character, cost 8, 8000, <Strike>, {Big Mom Pirates}).
 * "[On Play] Add up to 1 Character with a cost of 8 or less to the top or bottom of the owner's
 *  Life cards face-up."
 * Official Q&A (OP03-123): the Character may be one of your own.
 * Scenery: V.c8 Shiki (cost 8, 10000), ST34-004 Linlin (cost 10), V.c3 Marco (cost 3).
 */
import { describe, expect, it } from 'vitest';
import { play } from '../helpers.ts';
import {
  chars,
  chooseNone,
  count,
  drive,
  lifeCards,
  mine,
  offeredCards,
  script,
  V,
} from './helpers-op03-ind-g5.ts';
import { choose } from './kit.ts';

const KAT = 'OP03-123';
const TEN = 'ST34-004';
const MINE = [V.komachiyo, V.c2];
const THEIRS = [V.c4, V.c5];

function game(p1: object = {}, p2: object = {}) {
  const g = mine(
    { hand: [KAT], life: MINE, characters: [V.c3], ...p1 },
    { life: THEIRS, characters: [V.c8, TEN, V.c6], ...p2 },
  );
  play(g, g.find('p1', 'hand', KAT));
  return g;
}

describe('OP03-123 Charlotte Katakuri: [On Play] add a cost 8 or less Character to its owner’s Life, face-up', () => {
  it('an opposing Character goes to the top of the opponent’s Life, face-up', () => {
    const g = game();
    choose(g, [g.find('p2', 'characters', V.c6)]);
    script(g, 'p1', ['top']);
    expect(lifeCards(g, 'p2')).toEqual([V.c6, ...THEIRS]);
    expect(g.zone('p2', 'life')[0]!.faceUp).toBe(true);
    expect(chars(g, 'p2').sort()).toEqual([V.c8, TEN].sort());
  });

  it('bottom: the Character is placed at the bottom of the owner’s Life, face-up', () => {
    const g = game();
    choose(g, [g.find('p2', 'characters', V.c6)]);
    script(g, 'p1', ['bottom']);
    expect(lifeCards(g, 'p2')).toEqual([...THEIRS, V.c6]);
    expect(g.zone('p2', 'life')[2]!.faceUp).toBe(true);
  });

  it('Q&A: one of your own Characters may be added to your own Life', () => {
    const g = game();
    choose(g, [g.find('p1', 'characters', V.c3)]);
    script(g, 'p1', ['top']);
    expect(lifeCards(g)).toEqual([V.c3, ...MINE]);
    expect(chars(g)).toEqual([KAT]);
    expect(count(g, 'p2', 'life')).toBe(2);
  });

  it('a cost 8 Character (boundary) is offered; a cost 10 Character is not', () => {
    const g = game();
    const offered = offeredCards(g);
    expect(offered).toContain(V.c8);
    expect(offered).not.toContain(TEN);
  });

  it('a cost 8 Character can be added', () => {
    const g = game();
    choose(g, [g.find('p2', 'characters', V.c8)]);
    script(g, 'p1', ['top']);
    expect(lifeCards(g, 'p2')[0]).toBe(V.c8);
    expect(count(g, 'p2', 'life')).toBe(3);
  });

  it('"up to 1": may add nothing', () => {
    const g = game();
    chooseNone(g);
    expect(count(g, 'p1', 'life')).toBe(2);
    expect(count(g, 'p2', 'life')).toBe(2);
    expect(chars(g, 'p2')).toHaveLength(3);
  });

  it('the Character is placed face-up on your own Life as well', () => {
    const g = game();
    choose(g, [g.find('p1', 'characters', V.c3)]);
    script(g, 'p1', ['top']);
    expect(g.zone('p1', 'life')[0]!.faceUp).toBe(true);
  });

  it('only 1 Character is added', () => {
    const g = game();
    choose(g, [g.find('p2', 'characters', V.c6)]);
    script(g, 'p1', ['top']);
    drive(g, 'p1');
    expect(count(g, 'p2', 'life')).toBe(3);
  });

  it('Katakuri himself (cost 8) is a legal choice', () => {
    const g = game();
    expect(offeredCards(g)).toContain(KAT);
  });
});
