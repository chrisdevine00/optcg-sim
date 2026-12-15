/**
 * ST38-009 Mr.1(Daz.Bonez) (Black Character, cost 5, 6000, no Counter, {Baroque Works}).
 * "If you have 10 or more cards in your trash, this Character gains [Rush]."
 */
import { describe, expect, it } from 'vitest';
import { playFromHand, pos, times, VN } from './helpers-st37-38.ts';

const M = 'ST38-009';

const canAttack = (g: ReturnType<typeof pos>, id: string) =>
  g.legal().some((a) => a.type === 'attack' && a.attacker === id);

describe('ST38-009 Mr.1', () => {
  it('10 cards in trash: has [Rush] and can attack the turn it is played', () => {
    const g = pos({ hand: [M], trash: times(10, VN.c1) }, {});
    const id = playFromHand(g, M);
    expect(g.card(id).keywords).toContain('Rush');
    expect(canAttack(g, id)).toBe(true);
  });

  it('9 cards in trash: no [Rush], cannot attack the turn it is played', () => {
    const g = pos({ hand: [M], trash: times(9, VN.c1) }, {});
    const id = playFromHand(g, M);
    expect(g.card(id).keywords).not.toContain('Rush');
    expect(canAttack(g, id)).toBe(false);
  });

  it('11 cards in trash also works (10 or more)', () => {
    const g = pos({ hand: [M], trash: times(11, VN.c1) }, {});
    const id = playFromHand(g, M);
    expect(canAttack(g, id)).toBe(true);
  });

  it('the condition is live: reaching 10 cards in trash after it was played turns [Rush] on', () => {
    // Two 1-cost Events (no Alabasta Leader, so no effect) add 2 cards to the trash: 8 -> 10.
    const g = pos({ hand: [M, 'ST37-016', 'ST37-016'], trash: times(8, VN.c1) }, {});
    const id = playFromHand(g, M);
    expect(canAttack(g, id)).toBe(false);
    playFromHand(g, 'ST37-016');
    expect(g.zone('p1', 'trash')).toHaveLength(9);
    expect(canAttack(g, id)).toBe(false);
    playFromHand(g, 'ST37-016');
    expect(g.zone('p1', 'trash')).toHaveLength(10);
    expect(g.card(id).keywords).toContain('Rush');
    expect(canAttack(g, id)).toBe(true);
  });

  it("the opponent's trash does not count", () => {
    const g = pos({ hand: [M], trash: [] }, { trash: times(12, VN.c1) });
    const id = playFromHand(g, M);
    expect(canAttack(g, id)).toBe(false);
  });
});
