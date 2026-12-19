/** OP02-049 Emporio.Ivankov (Leader). */
import { describe, expect, it } from 'vitest';
import { dec, game, hand, PLAIN_BLUE, V } from './helpers.ts';

const ID = 'OP02-049';
const deck = [V.c2, V.c3, V.c4, V.c5, V.c6];
const start = (h: string[], extra: Parameters<typeof game>[2] = {}) =>
  game({ leader: ID, hand: h, deck }, { leader: PLAIN_BLUE }, extra);

describe('OP02-049 Emporio.Ivankov', () => {
  it('[End of Your Turn]: with 0 cards in hand, draws 2', () => {
    const g = start([]);
    g.act({ type: 'endTurn' });
    expect(hand(g, 'p1')).toEqual([V.c2, V.c3]);
  });

  it('QA-OP02 Q33: it is mandatory (no choice is offered)', () => {
    const g = start([]);
    g.act({ type: 'endTurn' });
    expect(dec(g)?.kind).not.toBe('optional');
    expect(hand(g, 'p1')).toHaveLength(2);
  });

  it('must not draw with 1 card in hand (boundary)', () => {
    const g = start([V.c1]);
    g.act({ type: 'endTurn' });
    expect(hand(g, 'p1')).toEqual([V.c1]);
    expect(g.zone('p1', 'deck')).toHaveLength(5);
  });

  it("must not fire at the end of your opponent's turn", () => {
    const g = start([], { turn: 4, activePlayer: 'p2' });
    g.act({ type: 'endTurn' });
    expect(hand(g, 'p1')).toHaveLength(1); // only the draw for its own turn
  });

  it('QA-OP02 Q32: reads the hand as it resolves, after another [End of Your Turn] emptied it', () => {
    const g = start([]);
    g.act({ type: 'endTurn' });
    expect(hand(g, 'p1')).toHaveLength(2);
  });
});
