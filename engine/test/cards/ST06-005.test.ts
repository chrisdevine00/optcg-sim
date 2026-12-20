/** ST06-005 Sengoku. */
import { describe, expect, it } from 'vitest';
import { attack, finishBattle, mk, V } from './helpers-st0109g4.ts';
import { none, pick } from './helpers.ts';

const ID = 'ST06-005';
const start = () => mk({ characters: [ID] }, { characters: [V.c6, V.c4] });
const cost = (g: ReturnType<typeof start>, card: string) =>
  g.card(g.find('p2', 'characters', card)).cost;

describe('ST06-005 Sengoku', () => {
  it('[When Attacking] gives up to 1 opposing Character -4 cost this turn', () => {
    const g = start();
    attack(g, g.find('p1', 'characters', ID));
    pick(g, [g.find('p2', 'characters', V.c6)]);
    expect(cost(g, V.c6)).toBe(2);
    expect(cost(g, V.c4)).toBe(4);
    finishBattle(g);
  });

  it('the cost can drop to 0 and never below', () => {
    const g = start();
    attack(g, g.find('p1', 'characters', ID));
    pick(g, [g.find('p2', 'characters', V.c4)]);
    expect(cost(g, V.c4)).toBe(0);
    finishBattle(g);
  });

  it('"up to 1": may choose nobody', () => {
    const g = start();
    attack(g, g.find('p1', 'characters', ID));
    none(g);
    expect(cost(g, V.c6)).toBe(6);
    finishBattle(g);
  });

  it('only this turn: the cost is back next turn', () => {
    const g = start();
    attack(g, g.find('p1', 'characters', ID));
    pick(g, [g.find('p2', 'characters', V.c6)]);
    finishBattle(g);
    g.act({ type: 'endTurn' });
    expect(cost(g, V.c6)).toBe(6);
  });

  it('does not fire when Sengoku does not attack (no effect on play)', () => {
    const g = start();
    expect(cost(g, V.c6)).toBe(6);
  });
});
