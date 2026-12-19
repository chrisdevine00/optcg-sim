/** ST12-007 Rika. */
import { describe, expect, it } from 'vitest';
import {
  accept,
  decline,
  dec,
  don,
  expectDecision,
  none,
  pick,
  play,
  PURPLE,
  V,
} from './helpers.ts';
import { canPick, mk, SLASH } from './helpers-st1214g2.ts';

const ID = 'ST12-007';
const start = (p2life = 3) =>
  mk(
    {
      hand: [ID],
      characters: [
        { card: SLASH.c2, rested: true },
        { card: SLASH.c5, rested: true },
        { card: V.c2, rested: true },
      ],
    },
    { life: Array(p2life).fill(PURPLE) },
  );

describe('ST12-007 Rika', () => {
  it('[On Play] (2): with 3 or more opponent Life, sets a <Slash> Character with a cost of 4 or less active', () => {
    const g = start();
    play(g, ID);
    accept(g);
    expect(canPick(g, g.find('p1', 'characters', SLASH.c2))).toBe(true);
    expect(canPick(g, g.find('p1', 'characters', SLASH.c5))).toBe(false); // cost 5
    expect(canPick(g, g.find('p1', 'characters', V.c2))).toBe(false); // Strike
    pick(g, [g.find('p1', 'characters', SLASH.c2)]);
    expect(g.card(g.find('p1', 'characters', SLASH.c2)).rested).toBe(false);
    expect(don(g, 'p1').rested).toBe(4); // Rika's cost 2 and the (2) cost
  });

  it('with 2 opponent Life cards nothing is set active (the DON!! are still rested)', () => {
    const g = start(2);
    play(g, ID);
    accept(g);
    expect(dec(g)?.kind).toBe('main');
    expect(g.card(g.find('p1', 'characters', SLASH.c2)).rested).toBe(true);
    expect(don(g, 'p1').rested).toBe(4);
  });

  it('the (2) cost may be declined: nothing is rested and nothing set active', () => {
    const g = start();
    play(g, ID);
    decline(g);
    expect(don(g, 'p1').rested).toBe(2);
    expect(g.card(g.find('p1', 'characters', SLASH.c2)).rested).toBe(true);
  });

  it('"up to 1": may set nothing active', () => {
    const g = start();
    play(g, ID);
    accept(g);
    expectDecision(g, 'choose', 'p1');
    none(g);
    expect(g.card(g.find('p1', 'characters', SLASH.c2)).rested).toBe(true);
  });
});
