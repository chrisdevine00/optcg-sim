/** OP04-049 Jack. */
import { describe, expect, it } from 'vitest';
import { endCounter, game, hand, passBlock, PLAIN_BLUE, V } from './helpers.ts';
import { koBy } from './helpers-op04g3.ts';

const ID = 'OP04-049';

describe('OP04-049 Jack', () => {
  it("[On K.O.] draws 1 when K.O.'d in battle", () => {
    const g = game(
      { leader: PLAIN_BLUE, characters: [{ card: ID, rested: true }] },
      { leader: PLAIN_BLUE, characters: [V.c7] },
      { turn: 4, activePlayer: 'p2' },
    );
    g.act({
      type: 'attack',
      attacker: g.find('p2', 'characters', V.c7),
      target: g.find('p1', 'characters', ID),
    });
    passBlock(g);
    endCounter(g);
    expect(g.zone('p1', 'trash').map((c) => c.card)).toEqual([ID]);
    expect(hand(g, 'p1')).toHaveLength(1);
  });

  it("[On K.O.] draws 1 when K.O.'d by an effect", () => {
    const g = game({ leader: PLAIN_BLUE, characters: [ID] }, { leader: PLAIN_BLUE });
    koBy(g, 'p1', ID, 'p2');
    expect(hand(g, 'p1')).toHaveLength(1);
  });

  it("does not draw when another Character is K.O.'d", () => {
    const g = game({ leader: PLAIN_BLUE, characters: [ID, V.c1] }, { leader: PLAIN_BLUE });
    koBy(g, 'p1', V.c1, 'p2');
    expect(hand(g, 'p1')).toHaveLength(0);
  });

  it("does not draw when it is returned to the hand instead of K.O.'d (not a K.O.)", () => {
    const g = game({ leader: PLAIN_BLUE, characters: [ID] }, { leader: PLAIN_BLUE });
    const id = g.find('p1', 'characters', ID);
    g.act({ type: 'attack', attacker: id, target: g.leader('p2') });
    expect(hand(g, 'p1')).toHaveLength(0);
  });
});
