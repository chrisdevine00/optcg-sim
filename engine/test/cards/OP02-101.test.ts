/** OP02-101 Strawberry. */
import { describe, expect, it } from 'vitest';
import { expectDecision, passBlock } from './helpers.ts';
import { attackLeader, BLK, canBlock, lower, mk, RED, V } from './helpers-op02g5.ts';

const ID = 'OP02-101';

const attack = (p1: string[], p2: string[]) => {
  const g = mk(RED, { characters: [ID, ...p1] }, { characters: p2 });
  return g;
};
const go = (g: ReturnType<typeof mk>) => {
  attackLeader(g, g.find('p1', 'characters', ID));
  expectDecision(g, 'block', 'p2');
};

describe('OP02-101 Strawberry', () => {
  it('with a Character with a cost of 0 on the field, a [Blocker] with a cost of 5 or less cannot be activated', () => {
    const g = attack([], [V.c1, BLK.c2]);
    lower(g, 'p2', V.c1, 1);
    go(g);
    expect(canBlock(g, g.find('p2', 'characters', BLK.c2))).toBe(false);
  });

  it('a cost-0 Character of your own counts too', () => {
    const g = attack([V.c1], [BLK.c3]);
    lower(g, 'p1', V.c1, 1);
    go(g);
    expect(canBlock(g, g.find('p2', 'characters', BLK.c3))).toBe(false);
  });

  it('without a Character with a cost of 0 the [Blocker] can block', () => {
    const g = attack([V.c1], [V.c1, BLK.c2]);
    go(g);
    expect(canBlock(g, g.find('p2', 'characters', BLK.c2))).toBe(true);
  });

  it('a [Blocker] with a cost of 6 can still block; one at 5 (boundary) cannot', () => {
    const g = attack([], [V.c1, BLK.c6]);
    lower(g, 'p2', V.c1, 1);
    go(g);
    expect(canBlock(g, g.find('p2', 'characters', BLK.c6))).toBe(true);
    const h = attack([], [V.c1, BLK.c6]);
    lower(h, 'p2', V.c1, 1);
    lower(h, 'p2', BLK.c6, 1);
    go(h);
    expect(canBlock(h, h.find('p2', 'characters', BLK.c6))).toBe(false);
  });

  it('the bar ends with the battle: with no block the attack lands', () => {
    const g = attack([], [V.c1, BLK.c2]);
    lower(g, 'p2', V.c1, 1);
    go(g);
    passBlock(g);
    expect(expectDecision(g, 'counter', 'p2')).toBeTruthy();
  });
});
