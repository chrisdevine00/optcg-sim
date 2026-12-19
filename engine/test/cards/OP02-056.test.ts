/** OP02-056 Donquixote Doflamingo. */
import { describe, expect, it } from 'vitest';
import { accept, decline, expectDecision, hand, option, play, trash, V } from './helpers.ts';
import { drainOrders } from './helpers-rgl-penel.ts';
import { attackLeader, canPick, choose, mk, RED } from './helpers-op08g2.ts';

const ID = 'OP02-056';
const DECK = [V.c1, V.c2, V.c3, V.c4, V.c5];

describe('OP02-056 Donquixote Doflamingo', () => {
  it('[On Play]: looks at the top 3 and puts them on the top or the bottom of the deck (nothing goes to the hand)', () => {
    const g = mk(RED, { hand: [ID], deck: DECK });
    play(g, ID);
    const d = expectDecision(g, 'choose', 'p1');
    expect(d.options?.map((o) => o.id)).toEqual(['top', 'bottom']);
    option(g, 'bottom');
    drainOrders(g);
    const deck = g.zone('p1', 'deck').map((c) => c.card);
    expect(deck.slice(0, 2)).toEqual([V.c4, V.c5]);
    expect(deck.slice(2).sort()).toEqual([V.c1, V.c2, V.c3].sort());
    expect(hand(g, 'p1')).toEqual([]);
  });

  const board = (don: number, p2chars: string[], handCards = [V.c1]) =>
    mk(
      RED,
      {
        characters: [{ card: ID, don }],
        hand: handCards,
        costArea: { active: 10 - don, rested: 0 },
      },
      { characters: p2chars },
    );

  it('[DON!! x1][When Attacking]: trash 1 card from hand: place a cost 1 or less opposing Character at the bottom of the deck', () => {
    const g = board(1, [V.c1, V.c2]);
    attackLeader(g, g.find('p1', 'characters', ID));
    accept(g);
    choose(g, g.find('p1', 'hand', V.c1));
    expect(canPick(g, g.find('p2', 'characters', V.c1))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c2))).toBe(false); // cost 2
    choose(g, g.find('p2', 'characters', V.c1));
    expect(trash(g, 'p1')).toEqual([V.c1]);
    expect(g.zone('p2', 'characters').map((c) => c.card)).toEqual([V.c2]);
    expect(g.zone('p2', 'deck').at(-1)!.card).toBe(V.c1);
  });

  it('the cost may be declined: nothing is trashed or placed', () => {
    const g = board(1, [V.c1]);
    attackLeader(g, g.find('p1', 'characters', ID));
    decline(g);
    expect(hand(g, 'p1')).toEqual([V.c1]);
    expect(g.zone('p2', 'characters')).toHaveLength(1);
  });

  it('without a DON!! card given the effect does not trigger', () => {
    const g = board(0, [V.c1]);
    attackLeader(g, g.find('p1', 'characters', ID));
    expectDecision(g, 'block', 'p2');
    expect(hand(g, 'p1')).toEqual([V.c1]);
  });

  it('with an empty hand the cost cannot be paid', () => {
    const g = board(1, [V.c1], []);
    attackLeader(g, g.find('p1', 'characters', ID));
    expect(g.isLegal({ type: 'optional', accept: true, player: 'p1' })).toBe(false);
    decline(g);
    expectDecision(g, 'block', 'p2');
  });
});
