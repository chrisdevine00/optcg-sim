/** ST14-008 Haredas. */
import { describe, expect, it } from 'vitest';
import { BLUE, dec, expectDecision, hand, pick, V } from './helpers.ts';
import { activate, C8, mk, SHC } from './helpers-st1214g2.ts';

const ID = 'ST14-008';

describe('ST14-008 Haredas', () => {
  it('[Activate: Main] rest this Character: +2 cost on a black {Straw Hat Crew} Character; then with a cost-8 Character, draw 1 and trash 1', () => {
    const g = mk({ characters: [ID, SHC.c3, C8], hand: [V.c1] });
    const h = g.find('p1', 'characters', ID);
    activate(g, h, 'activate');
    expect(g.card(h).rested).toBe(true);
    pick(g, [g.find('p1', 'characters', SHC.c3)]);
    expect(g.card(g.find('p1', 'characters', SHC.c3)).cost).toBe(5);
    expect(hand(g, 'p1')).toEqual([V.c1, BLUE]);
    expectDecision(g, 'choose', 'p1');
    pick(g, [g.find('p1', 'hand', BLUE)]);
    expect(hand(g, 'p1')).toEqual([V.c1]);
    expect(g.zone('p1', 'trash').map((c) => c.card)).toEqual([BLUE]);
  });

  it('with no Character with a cost of 8 or more, only the +2 cost is given', () => {
    const g = mk({ characters: [ID, SHC.c3], hand: [V.c1] });
    activate(g, g.find('p1', 'characters', ID), 'activate');
    pick(g, [g.find('p1', 'characters', SHC.c3)]);
    expect(dec(g)?.kind).toBe('main');
    expect(hand(g, 'p1')).toEqual([V.c1]);
  });

  it('the 8-cost condition is read after the +2 cost: a cost-6 black {Straw Hat Crew} Character raised to 8 counts', () => {
    const g = mk({ characters: [ID, SHC.c6], hand: [V.c1] });
    activate(g, g.find('p1', 'characters', ID), 'activate');
    pick(g, [g.find('p1', 'characters', SHC.c6)]);
    expect(g.card(g.find('p1', 'characters', SHC.c6)).cost).toBe(8);
    expect(hand(g, 'p1')).toEqual([V.c1, BLUE]);
    pick(g, [g.find('p1', 'hand', V.c1)]);
    expect(hand(g, 'p1')).toEqual([BLUE]);
  });

  it('"up to 1": with nothing chosen the draw and trash still follow when a cost-8 Character is on the field', () => {
    const g = mk({ characters: [ID, SHC.c3, C8], hand: [V.c1] });
    activate(g, g.find('p1', 'characters', ID), 'activate');
    g.act({ type: 'done' });
    expect(g.card(g.find('p1', 'characters', SHC.c3)).cost).toBe(3);
    expect(hand(g, 'p1')).toHaveLength(2);
  });
});
