/** OP05-022 Donquixote Rosinante (Leader). */
import { describe, expect, it } from 'vitest';
import { dec, endCounter, game, hand, PLAIN_BLUE, V } from './helpers.ts';
import { canBlockWith, mk, rested } from './helpers-a09g1.ts';

const ID = 'OP05-022';
const endTurn = (g: ReturnType<typeof mk>) => {
  g.act({ type: 'endTurn' });
};
const handOf = (n: number) => Array.from({ length: n }, () => V.c1);

describe('OP05-022 Donquixote Rosinante', () => {
  it('[End of Your Turn]: with 6 or less cards in hand, sets this Leader as active', () => {
    const g = mk({ leader: { card: ID, rested: true }, hand: handOf(6) });
    endTurn(g);
    expect(g.card(g.leader('p1')).rested).toBe(false);
  });

  it('boundary: with 7 cards in hand the Leader stays rested', () => {
    const g = mk({ leader: { card: ID, rested: true }, hand: handOf(7) });
    endTurn(g);
    expect(g.card(g.leader('p1')).rested).toBe(true);
  });

  it('an empty hand sets it as active too', () => {
    const g = mk({ leader: { card: ID, rested: true }, hand: [] });
    endTurn(g);
    expect(g.card(g.leader('p1')).rested).toBe(false);
  });

  it('nothing happens during the Main Phase: the Leader stays rested until the turn ends', () => {
    const g = mk({ leader: { card: ID, rested: true }, hand: handOf(2) });
    expect(g.card(g.leader('p1')).rested).toBe(true);
    expect(dec(g)?.kind).toBe('main');
  });

  it('[Blocker]: the Leader may block an attack on a rested Character', () => {
    const g = game(
      { leader: ID, characters: [rested(V.c1)] },
      { leader: PLAIN_BLUE, characters: [V.c7] },
      { turn: 4, activePlayer: 'p2' },
    );
    g.act({
      type: 'attack',
      attacker: g.find('p2', 'characters', V.c7),
      target: g.find('p1', 'characters', V.c1),
    });
    expect(dec(g)?.kind).toBe('block');
    expect(canBlockWith(g, g.leader('p1'))).toBe(true);
  });

  it('Q12: a Leader that blocked and loses the battle takes damage', () => {
    const g = game(
      { leader: ID, characters: [rested(V.c1)], hand: handOf(1) },
      { leader: PLAIN_BLUE, characters: [V.c7] },
      { turn: 4, activePlayer: 'p2' },
    );
    const before = g.zone('p1', 'life').length;
    g.act({
      type: 'attack',
      attacker: g.find('p2', 'characters', V.c7),
      target: g.find('p1', 'characters', V.c1),
    });
    g.act({ type: 'block', blocker: g.leader('p1') });
    endCounter(g);
    while (dec(g)?.kind === 'trigger') g.act({ type: 'trigger', activate: false });
    expect(g.zone('p1', 'life')).toHaveLength(before - 1);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([V.c1]);
    expect(hand(g, 'p1')).toHaveLength(2);
  });
});
