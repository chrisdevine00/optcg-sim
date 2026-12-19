/** OP01-080 Miss Doublefinger(Zala). */
import { describe, expect, it } from 'vitest';
import { expectDecision, hand, play, trash } from './helpers.ts';
import { koByEffect, koedInBattle, mk, RED_LEADER } from './helpers-op01g4.ts';

const ID = 'OP01-080';

describe('OP01-080 Miss Doublefinger(Zala)', () => {
  it('[On K.O.]: draws 1 card when K.O.\'d by an effect', () => {
    const g = mk({ characters: [ID] });
    koByEffect(g, ID);
    expect(hand(g, 'p1')).toHaveLength(1);
    expect(trash(g, 'p1')).toEqual([ID]);
    expectDecision(g, 'main', 'p1');
  });

  it('QA-OP01 Q63: the draw is mandatory: no optional prompt is offered', () => {
    const g = mk({ characters: [ID] });
    koByEffect(g, ID);
    expect(g.legal().some((a) => a.type === 'optional')).toBe(false);
    expect(hand(g, 'p1')).toHaveLength(1);
  });

  it('draws when K.O.\'d in battle too', () => {
    const g = koedInBattle(ID, { leader: RED_LEADER });
    expect(hand(g, 'p1')).toHaveLength(1);
  });

  it('draws exactly 1 card, not on play', () => {
    const g = mk({ hand: [ID] });
    play(g, ID);
    expect(hand(g, 'p1')).toHaveLength(0);
    expectDecision(g, 'main', 'p1');
  });
});
