/** OP05-080 Elizabello II ([When Attacking][Once Per Turn] return 20 trash cards and shuffle: [Double Attack], +10000). */
import { describe, expect, it } from 'vitest';
import {
  accept,
  attackLeader,
  dec,
  decline,
  game,
  PLAIN_BLUE,
  PLAIN_PURPLE,
  pick,
  times,
  V,
} from './helpers-op05g3.ts';

const ID = 'OP05-080';
const mk = (n: number, seed?: number) =>
  game(
    {
      leader: PLAIN_PURPLE,
      characters: [ID],
      trash: [...times(n - 1, V.c1), V.c2].slice(0, n),
      deck: times(5, V.c4),
    },
    { leader: PLAIN_BLUE, life: times(4, V.c1) },
    seed === undefined ? {} : { seed },
  );
type G = ReturnType<typeof mk>;
const me = (g: G) => g.find('p1', 'characters', ID);

describe('OP05-080 Elizabello II', () => {
  it('with 20 cards in the trash: all 20 go into the deck, shuffled, no order asked; [Double Attack] and +10000', () => {
    const g = mk(20);
    attackLeader(g, me(g));
    expect(dec(g)?.kind).toBe('optional');
    const before = g.events.length;
    accept(g);
    expect(g.zone('p1', 'trash')).toEqual([]);
    expect(g.zone('p1', 'deck')).toHaveLength(25);
    expect(g.events.slice(before).some((e) => e.type === 'Shuffled')).toBe(true);
    expect(dec(g)?.kind).not.toBe('order');
    expect(g.power(me(g))).toBe(15000);
    expect(g.card(me(g)).keywords).toContain('Double Attack');
  });

  it('the battle deals 2 damage; both gains end with the battle', () => {
    const g = mk(20);
    attackLeader(g, me(g));
    accept(g);
    g.act({ type: 'block', blocker: null });
    g.act({ type: 'endCounter' });
    while (dec(g)?.kind === 'trigger') g.act({ type: 'trigger', activate: false });
    expect(g.zone('p2', 'life')).toHaveLength(2);
    expect(g.power(me(g))).toBe(5000);
    expect(g.card(me(g)).keywords).not.toContain('Double Attack');
  });

  it('with 22 cards you choose which 20; 2 stay', () => {
    const g = mk(22);
    attackLeader(g, me(g));
    accept(g);
    if (dec(g)?.kind === 'choose')
      pick(
        g,
        g
          .zone('p1', 'trash')
          .slice(0, 20)
          .map((c) => c.instance),
      );
    expect(g.zone('p1', 'trash')).toHaveLength(2);
    expect(g.power(me(g))).toBe(15000);
  });

  it('with 19 cards the cost cannot be paid', () => {
    const g = mk(19);
    attackLeader(g, me(g));
    if (dec(g)?.kind === 'optional')
      expect(g.isLegal({ type: 'optional', accept: true, player: 'p1' })).toBe(false);
    expect(g.zone('p1', 'trash')).toHaveLength(19);
    expect(g.power(me(g))).toBe(5000);
  });

  it('"you may": declined, nothing moves', () => {
    const g = mk(20);
    attackLeader(g, me(g));
    decline(g);
    expect(g.zone('p1', 'trash')).toHaveLength(20);
    expect(g.power(me(g))).toBe(5000);
  });

  it('the deck order follows the seed: the trash cards do not just sit on top', () => {
    const orders = [1, 2, 3].map((seed) => {
      const g = mk(20, seed);
      attackLeader(g, me(g));
      accept(g);
      return g
        .zone('p1', 'deck')
        .map((c) => c.card)
        .join(',');
    });
    expect(new Set(orders).size).toBeGreaterThan(1);
  });
});
