/** ST06-012 Monkey.D.Garp. QA-ST06 Q4. */
import { describe, expect, it } from 'vitest';
import { activate, canPick, costMod, mk, offeredAb, V } from './helpers-st0109g4.ts';
import { expectDecision, hand, none, pick, trash } from './helpers.ts';

const ID = 'ST06-012';
const rested = (card: string) => ({ card, rested: true });
const start = (p1 = {}) =>
  mk({ characters: [ID], hand: [V.c1, V.c2], ...p1 }, { characters: [V.c4, V.c5] });
const garp = (g: ReturnType<typeof start>) => g.find('p1', 'characters', ID);
const oppChars = (g: ReturnType<typeof start>) => g.zone('p2', 'characters').map((c) => c.card);

describe('ST06-012 Monkey.D.Garp', () => {
  it('[Activate: Main] trash 1 card and rest this Character: K.O. a cost 4 or less Character', () => {
    const g = start();
    activate(g, garp(g), 'activate');
    pick(g, [g.find('p1', 'hand', V.c2)]);
    expect(canPick(g, g.find('p2', 'characters', V.c4))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c5))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c4)]);
    expect(oppChars(g)).toEqual([V.c5]);
    expect(trash(g, 'p1')).toEqual([V.c2]);
    expect(g.card(garp(g)).rested).toBe(true);
  });

  it('Q4: not offered with no card in hand, nor with Garp already rested (both costs or none)', () => {
    const a = start({ hand: [] });
    expect(offeredAb(a, garp(a), 'activate')).toBe(false);
    const b = start({ characters: [rested(ID)] });
    expect(offeredAb(b, b.find('p1', 'characters', ID), 'activate')).toBe(false);
  });

  it('reads the current cost: a cost 5 lowered to 4 is a target', () => {
    const g = start();
    costMod(g, g.find('p2', 'characters', V.c5), -1);
    activate(g, garp(g), 'activate');
    pick(g, [g.find('p1', 'hand', V.c1)]);
    expect(canPick(g, g.find('p2', 'characters', V.c5))).toBe(true);
  });

  it('"up to 1": the costs are paid even if nobody is K.O.\'d', () => {
    const g = start();
    activate(g, garp(g), 'activate');
    pick(g, [g.find('p1', 'hand', V.c1)]);
    none(g);
    expect(oppChars(g)).toEqual([V.c4, V.c5]);
    expect(hand(g, 'p1')).toEqual([V.c2]);
    expectDecision(g, 'main', 'p1');
  });

  it('the rest cost means it is not offered again while Garp stays rested', () => {
    const g = start();
    activate(g, garp(g), 'activate');
    pick(g, [g.find('p1', 'hand', V.c1)]);
    none(g);
    expect(offeredAb(g, garp(g), 'activate')).toBe(false); // rested now
  });
});
