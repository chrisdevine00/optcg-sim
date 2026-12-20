/** P-009 Trafalgar Law. */
import { describe, expect, it } from 'vitest';
import { dn, mk, V } from './helpers-st0109g6.ts';
import { dec, expectDecision, hand, payDon, play, times } from './helpers.ts';

const ID = 'P-009';
const start = (oppHand: number, oppLife: string[] = [V.c1, V.c2, V.c3]) =>
  mk({ hand: [ID], costArea: dn(6) }, { hand: times(oppHand, V.c4), life: oppLife });
const run = (g: ReturnType<typeof start>) => {
  play(g, ID);
  payDon(g);
};

describe('P-009 Trafalgar Law', () => {
  it('[On Play] with 6 cards in the opponent hand, the top Life card goes to their hand', () => {
    const g = start(6);
    run(g);
    expect(g.life('p2')).toBe(2);
    expect(hand(g, 'p2')).toHaveLength(7);
    expect(hand(g, 'p2').filter((c) => c === V.c1)).toHaveLength(1);
    expect(g.zone('p2', 'life').map((c) => c.card)).toEqual([V.c2, V.c3]);
  });

  it('the Life card is added to the hand, not dealt as damage: no [Trigger] decision', () => {
    const g = start(7, [V.c1, V.c2]); // V.c1 has a [Trigger] when used as a damaged Life card
    run(g);
    expectDecision(g, 'main', 'p1');
    expect(g.life('p2')).toBe(1);
  });

  it('with 5 cards or fewer in the opponent hand nothing happens', () => {
    const g = start(5);
    run(g);
    expect(g.life('p2')).toBe(3);
    expect(hand(g, 'p2')).toHaveLength(5);
  });

  it('QA-PROMO Q8: mandatory with 6 or more cards (no choice is offered to anyone)', () => {
    const g = start(8);
    play(g, ID);
    payDon(g);
    expect(g.legal().some((a) => a.type === 'optional')).toBe(false);
    expect(dec(g)?.kind).toBe('main');
    expect(g.life('p2')).toBe(2);
  });

  it('QA-PROMO Q7: with no Life cards nothing is added and nobody wins', () => {
    const g = start(6, []);
    run(g);
    expect(g.life('p2')).toBe(0);
    expect(hand(g, 'p2')).toHaveLength(6);
    expectDecision(g, 'main', 'p1');
  });
});
