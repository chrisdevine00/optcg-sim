/**
 * ST38-007 Miss.MerryChristmas(Drophy) (Blue Character, cost 3, 2000, Counter +1000, {Baroque Works}).
 * "[Blocker] [On K.O.] If you have 4 or less cards in your hand, draw 1 card."
 */
import { describe, expect, it } from 'vitest';
import { lightning } from './op18/kit-c.ts';
import {
  act,
  at,
  atMain,
  blockWith,
  chars,
  deck,
  hand,
  LD,
  pos,
  times,
  VN,
} from './helpers-st37-38.ts';

const D = 'ST38-007';

/** Drophy blocks a 3000 attacker and is K.O.'d (2000 power). */
function koAsBlocker(handSize: number) {
  const g = pos({ characters: [D], hand: times(handSize, VN.c1) }, { characters: [VN.c1] }, 'p2');
  act(g, { type: 'attack', attacker: at(g, 'p2', 'characters', VN.c1), target: g.leader('p1') });
  blockWith(g, at(g, 'p1', 'characters', D));
  return g;
}

describe('ST38-007 Drophy', () => {
  it('[Blocker] redirects the attack', () => {
    const g = koAsBlocker(0);
    expect(g.zone('p1', 'life')).toHaveLength(3);
    expect(chars(g, 'p1')).toEqual([]);
  });

  it('hand 4 (boundary): draws 1', () => {
    const g = koAsBlocker(4);
    expect(hand(g)).toHaveLength(5);
    expect(deck(g)).toHaveLength(9);
    expect(atMain(g, 'p2')).toBe(true);
  });

  it('hand 5: no draw', () => {
    const g = koAsBlocker(5);
    expect(hand(g)).toHaveLength(5);
    expect(deck(g)).toHaveLength(10);
  });

  it('empty hand: draws 1', () => {
    const g = koAsBlocker(0);
    expect(hand(g)).toHaveLength(1);
  });

  it("K.O.'d by an opponent's effect with 3 cards in hand: draws 1; with 5: does not", () => {
    for (const [n, drawn] of [
      [3, 1],
      [5, 0],
    ] as const) {
      const g = pos(
        { characters: [D], hand: times(n, VN.c1) },
        { leader: LD.kaido, hand: ['OP09-077'] },
        'p2',
      );
      lightning(g, at(g, 'p1', 'characters', D));
      expect(hand(g)).toHaveLength(n + drawn);
    }
  });
});
