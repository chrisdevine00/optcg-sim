/** OP01-025 Roronoa Zoro: [Rush] only (a verified override with its keyword, no script). */
import { describe, expect, it } from 'vitest';
import { play } from './helpers.ts';
import { canHit, mk, restedCard, V } from './helpers-op01g2.ts';

const ID = 'OP01-025';

describe('OP01-025 Roronoa Zoro', () => {
  it('[Rush]: can attack the turn it is played (the Leader, and a rested Character)', () => {
    const g = mk({ hand: [ID] }, { characters: [restedCard(V.c1)] });
    play(g, ID);
    expect(canHit(g, g.find('p1', 'characters', ID), g.leader('p2'))).toBe(true);
    expect(canHit(g, g.find('p1', 'characters', ID), g.find('p2', 'characters', V.c1))).toBe(true);
  });

  it('a Character without [Rush] cannot attack the turn it is played', () => {
    const g = mk({ hand: [V.c1] });
    play(g, V.c1);
    expect(canHit(g, g.find('p1', 'characters', V.c1), g.leader('p2'))).toBe(false);
  });
});
