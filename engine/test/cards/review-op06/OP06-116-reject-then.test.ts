/**
 * Review m6b-OP-06 R1: OP06-116 Reject. QA-OP06 Q61 names the second option as the whole sentence
 * "If your opponent has 1 Life card, deal 1 damage to your opponent. Then, add 1 card from the top
 * of your Life cards to your hand." The "Then" belongs to the damage mode, so the K.O. mode adds no
 * Life card. The script adds one after the K.O. mode too.
 */
import { describe, expect, it } from 'vitest';
import { act } from '../../independent/helpers.ts';
import { C, choose, mine, pickMode, zone } from '../../independent/cards/helpers-op06-ind-g4.ts';

const REJ = 'OP06-116';

function play(p2: Parameters<typeof mine>[1] = {}) {
  const g = mine({ hand: [REJ], life: [C.c1, C.c2, C.c3, C.c4] }, p2);
  act(g, { type: 'playCard', card: g.find('p1', 'hand', REJ) });
  return g;
}

describe('review m6b-OP-06 R1: OP06-116 Reject, the "Then" is part of the damage mode', () => {
  it('control: the K.O. mode K.O.s the chosen Character', () => {
    const g = play({ characters: [C.c5] });
    pickMode(g, 'K.O.');
    choose(g, [g.find('p2', 'characters', C.c5)]);
    expect(zone(g, 'p2', 'trash')).toEqual([C.c5]);
  });

  it.fails('the K.O. mode adds no Life card to the hand', () => {
    const g = play({ characters: [C.c5] });
    pickMode(g, 'K.O.');
    choose(g, [g.find('p2', 'characters', C.c5)]);
    expect(g.life('p1')).toBe(4);
    expect(zone(g, 'p1', 'hand')).toEqual([]);
  });
});
