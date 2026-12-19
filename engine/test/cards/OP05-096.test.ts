/** OP05-096 I Bid 500 Million!!: [Main] choose one (K.O. / return to hand / to Life face-up), a cost 1 or less opposing Character; then if you have a {Celestial Dragons} Character, draw 1. [Trigger] K.O. or return a cost 6 or less Character. */
import { describe, expect, it } from 'vitest';
import { BLUE, dec, hand, none, option, pick, play, V } from './helpers.ts';
import { canPick, mk } from './helpers-a09g1.ts';
import { damageWith } from './helpers-kalgara.ts';

const ID = 'OP05-096';
const CD = 'OP13-085'; // {Celestial Dragons}, cost 2

const start = (chars: string[] = [V.c4]) =>
  mk(
    { hand: [ID], characters: chars, deck: [V.c5, V.c6], costArea: { active: 3, rested: 0 } },
    { characters: [V.c1, V.c2] },
  );

describe('OP05-096 I Bid 500 Million!!', () => {
  it("mode 1: K.O. a Character cost 1 or less; no draw even with a {Celestial Dragons} Character (the draw is mode 3's)", () => {
    const g = start([CD]);
    play(g, ID);
    option(g, '0');
    pick(g, [g.find('p2', 'characters', V.c1)]);
    expect(g.zone('p2', 'characters').map((c) => c.card)).toEqual([V.c2]);
    expect(g.zone('p2', 'trash').map((c) => c.card)).toEqual([V.c1]);
    expect(hand(g, 'p1')).toEqual([]);
  });

  it("mode 2: returns it to the owner's hand; no draw without a {Celestial Dragons} Character", () => {
    const g = start();
    play(g, ID);
    option(g, '1');
    pick(g, [g.find('p2', 'characters', V.c1)]);
    expect(hand(g, 'p2')).toEqual([V.c1]);
    expect(hand(g, 'p1')).toEqual([]);
  });

  it('mode 3: places it at the top or bottom of their Life face-up', () => {
    const g = start();
    play(g, ID);
    option(g, '2');
    pick(g, [g.find('p2', 'characters', V.c1)]);
    option(g, 'bottom');
    const life = g.zone('p2', 'life');
    expect(life[life.length - 1]!.card).toBe(V.c1);
    expect(life[life.length - 1]!.faceUp).toBe(true);
    expect(g.zone('p2', 'characters').map((c) => c.card)).toEqual([V.c2]);
    expect(hand(g, 'p1')).toEqual([]);
  });

  it('mode 3 with a {Celestial Dragons} Character: then draws 1', () => {
    const g = start([CD]);
    play(g, ID);
    option(g, '2');
    pick(g, [g.find('p2', 'characters', V.c1)]);
    option(g, 'top');
    expect(hand(g, 'p1')).toEqual([V.c5]);
  });

  it('only a Character with cost 1 or less is a candidate', () => {
    const g = start();
    play(g, ID);
    option(g, '0');
    expect(canPick(g, g.find('p2', 'characters', V.c1))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c2))).toBe(false);
  });

  it('mode 3: the draw follows even when nothing was placed (reading R15)', () => {
    const g = start([CD]);
    play(g, ID);
    option(g, '2');
    none(g);
    expect(g.zone('p2', 'characters')).toHaveLength(2);
    expect(hand(g, 'p1')).toEqual([V.c5]);
  });

  it('[Trigger] K.O. a cost 6 or less Character', () => {
    const g = damageWith(ID, { deck: [BLUE] }, { characters: [V.c7, V.c6] });
    g.act({ type: 'trigger', activate: true });
    pick(g, [g.find('p2', 'characters', V.c6)]);
    expect(canPick(g, g.find('p2', 'characters', V.c6))).toBe(false);
    option(g, '0');
    expect(g.zone('p2', 'characters').map((c) => c.card)).toEqual([V.c7]);
    expect(g.zone('p2', 'trash').map((c) => c.card)).toEqual([V.c6]);
  });

  it("[Trigger] or return it to the owner's hand; cost 7 is not a candidate", () => {
    const g = damageWith(ID, { deck: [BLUE] }, { characters: [V.c7, V.c6] });
    g.act({ type: 'trigger', activate: true });
    expect(canPick(g, g.find('p2', 'characters', V.c7))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c6)]);
    option(g, '1');
    expect(hand(g, 'p2')).toEqual([V.c6]);
    expect(dec(g)?.kind).not.toBe('choose');
  });
});
