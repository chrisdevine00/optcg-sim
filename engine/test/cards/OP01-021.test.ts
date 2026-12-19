/** OP01-021 Franky. */
import { describe, expect, it } from 'vitest';
import { play } from './helpers.ts';
import { canHit, mk, restedCard, V } from './helpers-op01g2.ts';

const ID = 'OP01-021';
const start = (don: number, extra: object = {}) =>
  mk({ characters: [{ card: ID, don }], ...extra }, { characters: [V.c1, restedCard(V.c2)] });
const me = (g: ReturnType<typeof start>) => g.find('p1', 'characters', ID);

describe('OP01-021 Franky', () => {
  it('[DON!! x1]: can attack an active Character of the opponent', () => {
    const g = start(1);
    expect(canHit(g, me(g), g.find('p2', 'characters', V.c1))).toBe(true);
  });

  it('still attacks rested Characters and the Leader', () => {
    const g = start(1);
    expect(canHit(g, me(g), g.find('p2', 'characters', V.c2))).toBe(true);
    expect(canHit(g, me(g), g.leader('p2'))).toBe(true);
  });

  it('without a DON!! card given it cannot attack an active Character', () => {
    const g = start(0);
    expect(canHit(g, me(g), g.find('p2', 'characters', V.c1))).toBe(false);
    expect(canHit(g, me(g), g.find('p2', 'characters', V.c2))).toBe(true);
  });

  it('only this Character: the Leader cannot attack an active Character', () => {
    const g = start(1);
    expect(canHit(g, g.leader('p1'), g.find('p2', 'characters', V.c1))).toBe(false);
  });

  it('QA-OP01 Q16: it has no [Rush]: it cannot attack the turn it is played, DON!! or not', () => {
    const g = mk({ hand: [ID] }, { characters: [restedCard(V.c2)] });
    play(g, ID);
    expect(canHit(g, g.find('p1', 'characters', ID), g.leader('p2'))).toBe(false);
    expect(canHit(g, g.find('p1', 'characters', ID), g.find('p2', 'characters', V.c2))).toBe(false);
  });
});
