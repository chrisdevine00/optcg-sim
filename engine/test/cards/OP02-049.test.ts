/** OP02-049 Emporio.Ivankov (Leader). */
import { describe, expect, it } from 'vitest';
import { accept, dec, game, hand, PLAIN_BLUE, pick, V } from './helpers.ts';
import { rested } from './helpers-a09g1.ts';

const ID = 'OP02-049';
const deck = [V.c2, V.c3, V.c4, V.c5, V.c6];
const start = (h: string[], extra: Parameters<typeof game>[2] = {}) =>
  game({ leader: ID, hand: h, deck }, { leader: PLAIN_BLUE }, extra);

/** The Leader with a rested [OP02-065 Mr.3(Galdino)] (its [End of Your Turn] trashes 1 card to set it active). */
const withMr3 = (h: string[]) =>
  game({ leader: ID, hand: h, deck, characters: [rested('OP02-065')] }, { leader: PLAIN_BLUE });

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

  it('reads the hand as it resolves: an empty hand at the end of the turn draws 2', () => {
    const g = start([]);
    g.act({ type: 'endTurn' });
    expect(hand(g, 'p1')).toHaveLength(2);
  });

  it('QA-OP02 Q32: with [OP02-065 Mr.3(Galdino)] the turn player may resolve Mr.3 first: the hand reaches 0 and the Leader draws 2', () => {
    const g = withMr3([V.c1]);
    g.act({ type: 'endTurn' });
    expect(dec(g)?.kind).toBe('order');
    const orders = g.legal().filter((a) => a.type === 'order');
    expect(orders).toHaveLength(2);
    const mr3 = orders.find((a) => 'first' in a && !String(a.first).startsWith(g.leader('p1')));
    g.act(mr3!);
    accept(g);
    pick(g, [g.find('p1', 'hand', V.c1)]);
    expect(g.card(g.find('p1', 'characters', 'OP02-065')).rested).toBe(false);
    expect(hand(g, 'p1')).toEqual([V.c2, V.c3]);
  });

  it('QA-OP02 Q32 (other order): the Leader first sees 1 card in hand and draws nothing', () => {
    const g = withMr3([V.c1]);
    g.act({ type: 'endTurn' });
    const leaderFirst = g
      .legal()
      .find(
        (a) => a.type === 'order' && 'first' in a && String(a.first).startsWith(g.leader('p1')),
      );
    g.act(leaderFirst!);
    accept(g);
    pick(g, [g.find('p1', 'hand', V.c1)]);
    expect(hand(g, 'p1')).toEqual([]);
  });
});
