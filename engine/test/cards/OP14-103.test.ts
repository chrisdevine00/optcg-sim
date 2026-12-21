/** OP14-103 Gloriosa (Grandma Nyon). */
import { describe, expect, it } from 'vitest';
import {
  accept,
  decline,
  dec,
  expectDecision,
  hand,
  none,
  option,
  pick,
  play,
  takeDamage,
  V,
} from './helpers.ts';
import { game, PLAIN_BLUE, PLAIN_PURPLE } from './helpers-op07g1.ts';

const ID = 'OP14-103';

const start = (life: string[] = [V.c4, V.c5, V.c6]) =>
  game(
    { leader: PLAIN_PURPLE, hand: [ID, V.c1], life, costArea: { active: 10, rested: 0 } },
    { leader: PLAIN_BLUE },
  );

describe('OP14-103 Gloriosa (Grandma Nyon)', () => {
  it('[On Play] add 1 Life card (top) to your hand: add up to 1 card from your hand to the top of your Life', () => {
    const g = start();
    play(g, ID);
    accept(g);
    if (dec(g)?.options?.length) option(g, dec(g)!.options![0]!.id); // top or bottom
    expect(g.zone('p1', 'life')).toHaveLength(2);
    expect(hand(g, 'p1')).toHaveLength(2); // V.c1 and the Life card
    pick(g, [g.find('p1', 'hand', V.c1)]);
    expect(g.zone('p1', 'life')).toHaveLength(3);
    expect(g.zone('p1', 'life')[0]!.card).toBe(V.c1);
  });

  it('"up to 1": the card from the hand may be left out', () => {
    const g = start();
    play(g, ID);
    accept(g);
    if (dec(g)?.options?.length) option(g, dec(g)!.options![0]!.id);
    none(g);
    expect(g.zone('p1', 'life')).toHaveLength(2);
  });

  it('with no Life card the cost cannot be paid: nothing happens', () => {
    const g = start([]);
    play(g, ID);
    expectDecision(g, 'main', 'p1');
    expect(g.zone('p1', 'life')).toHaveLength(0);
  });

  it('declining the cost does nothing', () => {
    const g = start();
    play(g, ID);
    decline(g);
    expect(g.zone('p1', 'life')).toHaveLength(3);
  });

  it('[Trigger] play this card: it is played when revealed as a Life card', () => {
    const g = game(
      { leader: PLAIN_PURPLE, life: [ID, V.c1] },
      { leader: PLAIN_BLUE, characters: [V.c4], costArea: { active: 10, rested: 0 } },
      { turn: 4, activePlayer: 'p2' },
    );
    g.act({ type: 'attack', attacker: g.find('p2', 'characters', V.c4), target: g.leader('p1') });
    g.act({ type: 'block', blocker: null });
    g.act({ type: 'endCounter' });
    g.act({ type: 'trigger', activate: true });
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([ID]);
    void takeDamage;
  });
});
