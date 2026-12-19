/** OP05-070 Fra-Nosuke. */
import { describe, expect, it } from 'vitest';
import { ca, game, PLAIN_BLUE } from './helpers-op05g3.ts';

const ID = 'OP05-070';
const start = (don: number, given: number, fresh = false) =>
  game(
    {
      leader: 'ST01-001',
      characters: [{ card: ID, don: given, playedThisTurn: fresh }],
      costArea: ca(don - given),
    },
    { leader: PLAIN_BLUE },
  );
const hasRush = (g: ReturnType<typeof start>) =>
  g.card(g.find('p1', 'characters', ID)).keywords.includes('Rush');

describe('OP05-070 Fra-Nosuke', () => {
  it('[DON!! x1] with 8 or more DON!! on your field: gains [Rush]', () => {
    expect(hasRush(start(8, 1))).toBe(true);
  });
  it('boundary: 7 DON!! on the field: no [Rush]', () => {
    expect(hasRush(start(7, 1))).toBe(false);
  });
  it('without a DON!! given to it, no [Rush] even with 10 DON!!', () => {
    expect(hasRush(start(10, 0))).toBe(false);
  });
  it('with [Rush] it can attack the turn it is played', () => {
    const g = start(8, 1, true);
    expect(
      g.isLegal({
        type: 'attack',
        attacker: g.find('p1', 'characters', ID),
        target: g.leader('p2'),
        player: 'p1',
      }),
    ).toBe(true);
  });
  it('without [Rush] a Character played this turn cannot attack', () => {
    const g = start(7, 1, true);
    expect(
      g.isLegal({
        type: 'attack',
        attacker: g.find('p1', 'characters', ID),
        target: g.leader('p2'),
        player: 'p1',
      }),
    ).toBe(false);
  });
});
