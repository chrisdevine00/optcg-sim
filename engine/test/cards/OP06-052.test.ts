/** OP06-052 Tokikake. */
import { describe, expect, it } from 'vitest';
import { dec, endCounter, game, passBlock, PLAIN_BLUE, times, V } from './helpers.ts';
import { koBy, RED_LEADER } from './helpers-op06g2.ts';

const ID = 'OP06-052';

/** p2's 9000 Character attacks the rested Tokikake (with `don` DON!! given) while p1 holds `n` cards. */
const attack = (n: number, don: number) => {
  const g = game(
    { leader: RED_LEADER, characters: [{ card: ID, rested: true, don }], hand: times(n, V.c1) },
    { leader: PLAIN_BLUE, characters: [V.c7] },
    { turn: 4, activePlayer: 'p2' },
  );
  g.act({
    type: 'attack',
    attacker: g.find('p2', 'characters', V.c7),
    target: g.find('p1', 'characters', ID),
  });
  if (dec(g)?.kind === 'block') passBlock(g);
  if (dec(g)?.kind === 'counter') endCounter(g);
  return g;
};

describe('OP06-052 Tokikake', () => {
  it("[DON!! x1] with 4 or less cards in hand, it cannot be K.O.'d in battle", () => {
    const g = attack(4, 1);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([ID]);
  });

  it("with 5 or more cards in hand it can be K.O.'d", () => {
    const g = attack(5, 1);
    expect(g.zone('p1', 'characters')).toHaveLength(0);
  });

  it("without a DON!! card given it can be K.O.'d", () => {
    const g = attack(2, 0);
    expect(g.zone('p1', 'characters')).toHaveLength(0);
  });

  it('only battle is covered: an effect K.O. still works', () => {
    const g = game(
      { leader: RED_LEADER, characters: [{ card: ID, don: 1 }], hand: [] },
      { leader: PLAIN_BLUE },
    );
    koBy(g, 'p1', ID, 'p2');
    expect(g.zone('p1', 'characters')).toHaveLength(0);
  });
});
