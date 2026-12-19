/** P-050 Sanji. */
import { describe, expect, it } from 'vitest';
import { BLUE, game, PLAIN_BLUE, times } from './helpers.ts';

const ID = 'P-050';

describe('P-050 Sanji: [Blocker]; [DON!! x1] [Your Turn] if you have 3 or less cards in hand, +4000 power', () => {
  const start = (handSize: number, don = 1, extra: Parameters<typeof game>[2] = {}) =>
    game(
      { leader: PLAIN_BLUE, hand: times(handSize, BLUE), characters: [{ card: ID, don }] },
      { leader: PLAIN_BLUE },
      extra,
    );
  const power = (g: ReturnType<typeof start>) => g.power(g.find('p1', 'characters', ID));

  it('gains +4000 on your turn with a DON!! given and 3 cards in hand', () => {
    const g = start(3);
    // 2000 base + 1000 for the given DON!! + 4000.
    expect(power(g)).toBe(7000);
  });

  it('boundary: with 4 cards in hand there is no bonus', () => {
    const g = start(4);
    expect(power(g)).toBe(3000);
  });

  it('without a DON!! given there is no bonus', () => {
    const g = start(0, 0);
    expect(power(g)).toBe(2000);
  });

  it("on your opponent's turn there is no bonus", () => {
    const g = start(0, 1, { turn: 4, activePlayer: 'p2' });
    expect(power(g)).toBe(2000);
  });

  it('is a [Blocker]', () => {
    const g = start(0);
    expect(g.card(g.find('p1', 'characters', ID)).keywords).toContain('Blocker');
  });
});
