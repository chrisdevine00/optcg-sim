/** OP05-085 Nefeltari Cobra. */
import { describe, expect, it } from 'vitest';
import { canBlockWith, mk, p2Attacks, play, trash, V } from './helpers-op05g3.ts';

const ID = 'OP05-085';

describe('OP05-085 Nefeltari Cobra', () => {
  it('[On Play]: trashes 1 card from the top of your deck', () => {
    const g = mk({ hand: [ID], deck: [V.c1, V.c2, V.c3] });
    play(g, ID);
    expect(trash(g, 'p1')).toEqual([V.c1]);
    expect(g.zone('p1', 'deck')).toHaveLength(2);
  });
  it('with an empty deck nothing happens', () => {
    const g = mk({ hand: [ID], deck: [] });
    play(g, ID);
    expect(trash(g, 'p1')).toEqual([]);
  });
  it('[Blocker]: may block', () => {
    const g = p2Attacks({ leader: 'ST01-001', characters: [ID] }, V.c4, [V.c4]);
    expect(canBlockWith(g, g.find('p1', 'characters', ID))).toBe(true);
  });
  it("the opponent's deck is untouched", () => {
    const g = mk({ hand: [ID] }, { deck: [V.c1, V.c2] });
    play(g, ID);
    expect(g.zone('p2', 'deck')).toHaveLength(2);
  });
});
