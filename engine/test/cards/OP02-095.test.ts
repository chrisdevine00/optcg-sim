/** OP02-095 Onigumo. */
import { describe, expect, it } from 'vitest';
import { game, PLAIN_BLUE, PLAIN_PURPLE, V } from './helpers.ts';
import { costMod } from './helpers-eb01g2.ts';

const ID = 'OP02-095';
type G = ReturnType<typeof game>;
const mk = (mine: string[] = [], theirs: string[] = []) =>
  game(
    { leader: PLAIN_PURPLE, characters: [ID, ...mine] },
    { leader: PLAIN_BLUE, characters: theirs },
  );
const banish = (g: G) => g.card(g.find('p1', 'characters', ID)).keywords.includes('Banish');

describe('OP02-095 Onigumo', () => {
  it('has no [Banish] while no Character has a cost of 0', () => {
    expect(banish(mk([V.c1], [V.c1]))).toBe(false);
  });

  it('an opposing Character with a cost of 0 gives it [Banish]', () => {
    const g = mk([], [V.c1]);
    costMod(g, g.find('p2', 'characters', V.c1), -1);
    expect(banish(g)).toBe(true);
  });

  it('your own Character with a cost of 0 counts too (audit R6)', () => {
    const g = mk([V.c1]);
    costMod(g, g.find('p1', 'characters', V.c1), -1);
    expect(banish(g)).toBe(true);
  });

  it('a cost of 1 is not 0', () => {
    const g = mk([], [V.c2]);
    costMod(g, g.find('p2', 'characters', V.c2), -1);
    expect(banish(g)).toBe(false);
  });

  it('is read live: the [Banish] is gone once the cost is no longer 0', () => {
    const g = mk([], [V.c1]);
    const id = g.find('p2', 'characters', V.c1);
    costMod(g, id, -1);
    expect(banish(g)).toBe(true);
    costMod(g, id, 2);
    expect(banish(g)).toBe(false);
  });
});
