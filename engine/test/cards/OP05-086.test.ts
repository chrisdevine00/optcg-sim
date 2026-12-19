/** OP05-086 Nefeltari Vivi. */
import { describe, expect, it } from 'vitest';
import { canBlockWith, p2Attacks, times, V } from './helpers-op05g3.ts';

const ID = 'OP05-086';
const atk = (trashN: number) =>
  p2Attacks({ leader: 'ST01-001', characters: [ID], trash: times(trashN, V.c1) }, V.c4, [V.c4]);

describe('OP05-086 Nefeltari Vivi', () => {
  it('with 10 or more cards in your trash it gains [Blocker]', () => {
    const g = atk(10);
    expect(g.card(g.find('p1', 'characters', ID)).keywords).toContain('Blocker');
    expect(canBlockWith(g, g.find('p1', 'characters', ID))).toBe(true);
  });
  it('boundary (Q31): with 9 cards it has no [Blocker]', () => {
    const g = atk(9);
    expect(g.card(g.find('p1', 'characters', ID)).keywords).not.toContain('Blocker');
    expect(canBlockWith(g, g.find('p1', 'characters', ID))).toBe(false);
  });
  it('more than 10 still counts', () => {
    const g = atk(14);
    expect(canBlockWith(g, g.find('p1', 'characters', ID))).toBe(true);
  });
  it("the opponent's trash does not count", () => {
    const g = p2Attacks({ leader: 'ST01-001', characters: [ID], trash: times(3, V.c1) }, V.c4, [
      V.c4,
    ]);
    expect(canBlockWith(g, g.find('p1', 'characters', ID))).toBe(false);
  });
});
