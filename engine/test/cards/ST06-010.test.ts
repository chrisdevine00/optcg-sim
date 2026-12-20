/** ST06-010 Helmeppo. */
import { describe, expect, it } from 'vitest';
import { mk, V } from './helpers-st0109g4.ts';
import { none, pick, play } from './helpers.ts';

const ID = 'ST06-010';
const start = () => mk({ hand: [ID] }, { characters: [V.c6, V.c2] });
const cost = (g: ReturnType<typeof start>, card: string) =>
  g.card(g.find('p2', 'characters', card)).cost;

describe('ST06-010 Helmeppo', () => {
  it('[On Play] gives up to 1 opposing Character -3 cost this turn', () => {
    const g = start();
    play(g, ID);
    pick(g, [g.find('p2', 'characters', V.c6)]);
    expect(cost(g, V.c6)).toBe(3);
    expect(cost(g, V.c2)).toBe(2);
  });

  it('a low cost drops to 0, not below', () => {
    const g = start();
    play(g, ID);
    pick(g, [g.find('p2', 'characters', V.c2)]);
    expect(cost(g, V.c2)).toBe(0);
  });

  it('"up to 1": may choose nobody', () => {
    const g = start();
    play(g, ID);
    none(g);
    expect(cost(g, V.c6)).toBe(6);
  });

  it('the reduction ends with the turn', () => {
    const g = start();
    play(g, ID);
    pick(g, [g.find('p2', 'characters', V.c6)]);
    g.act({ type: 'endTurn' });
    expect(cost(g, V.c6)).toBe(6);
  });

  it('with no opposing Character nothing is asked', () => {
    const g = mk({ hand: [ID] });
    play(g, ID);
    expect(g.legal().some((a) => a.type === 'pick')).toBe(false);
  });
});
