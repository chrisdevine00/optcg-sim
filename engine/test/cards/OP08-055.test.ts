/** OP08-055 Phoenix Brand. */
import { describe, expect, it } from 'vitest';
import { accept, dec, decline, hand, none, pick, play, trash } from './helpers.ts';
import { canPick } from './helpers-w3s.ts';
import { idsOf, mk, V, WB3, WB4 } from './helpers-op08g3.ts';

const ID = 'OP08-055';
const start = (
  h: string[] = [WB3, WB4],
  p2: string[] = [V.c5, V.c6, V.c7],
  p1c: string[] = [V.c1],
) => mk({ hand: [ID, ...h], characters: p1c }, { characters: p2 });
const reveal2 = (g: ReturnType<typeof start>, a: string, b: string) => {
  accept(g);
  pick(g, [g.find('p1', 'hand', a), g.find('p1', 'hand', b)]);
};

describe('OP08-055 Phoenix Brand', () => {
  it('reveal 2 Whitebeard Pirates cards: places an opponent Character of cost 6 or less at the bottom of its deck', () => {
    const g = start();
    play(g, ID);
    reveal2(g, WB3, WB4);
    expect(g.eventsOfType('CardRevealed').length).toBeGreaterThanOrEqual(2);
    expect(canPick(g, g.find('p2', 'characters', V.c6))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c7))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c6)]);
    expect(idsOf(g, 'p2', 'characters')).toEqual([V.c5, V.c7]);
    expect(idsOf(g, 'p2', 'deck').at(-1)).toBe(V.c6);
    expect(hand(g, 'p1').sort()).toEqual([WB3, WB4].sort());
    expect(trash(g, 'p1')).toEqual([ID]);
  });

  it('"up to 1 Character": it may be your own, which goes to the bottom of your deck', () => {
    const g = start();
    play(g, ID);
    reveal2(g, WB3, WB4);
    pick(g, [g.find('p1', 'characters', V.c1)]);
    expect(idsOf(g, 'p1', 'characters')).toEqual([]);
    expect(idsOf(g, 'p1', 'deck').at(-1)).toBe(V.c1);
  });

  it('"up to 1": may choose nothing, the cost is still paid', () => {
    const g = start();
    play(g, ID);
    reveal2(g, WB3, WB4);
    none(g);
    expect(idsOf(g, 'p2', 'characters')).toHaveLength(3);
    expect(hand(g, 'p1')).toHaveLength(2);
  });

  it('"You may": declining the reveal does nothing (the Event is still spent)', () => {
    const g = start();
    play(g, ID);
    decline(g);
    expect(idsOf(g, 'p2', 'characters')).toHaveLength(3);
    expect(trash(g, 'p1')).toEqual([ID]);
  });

  it('with only 1 Whitebeard Pirates card in hand the cost cannot be paid', () => {
    const g = start([WB3, V.c2]);
    play(g, ID);
    // The prompt is asked without looking at the hand (a hidden zone), but it cannot be accepted.
    expect(g.isLegal({ type: 'optional', accept: true, player: 'p1' })).toBe(false);
    decline(g);
    expect(dec(g)?.kind).toBe('main');
    expect(idsOf(g, 'p2', 'characters')).toHaveLength(3);
  });
});
