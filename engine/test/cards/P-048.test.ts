/** P-048 Arlong. */
import { describe, expect, it } from 'vitest';
import {
  BLUE,
  dec,
  expectDecision,
  game,
  hand,
  PLAIN_BLUE,
  pick,
  PURPLE,
  times,
  V,
} from './helpers.ts';

const ID = 'P-048';

describe('P-048 Arlong: [DON!! x1] [When Attacking] if you have 4 or more Life cards, your opponent places 1 card from hand at the bottom of their deck', () => {
  const start = (opts: { life?: number; don?: number; oppHand?: string[] } = {}) =>
    game(
      {
        leader: PLAIN_BLUE,
        characters: [{ card: ID, don: opts.don ?? 1 }],
        life: times(opts.life ?? 4, BLUE),
      },
      { leader: PLAIN_BLUE, hand: opts.oppHand ?? [V.c1, V.c2, V.c3], deck: times(5, PURPLE) },
    );
  const attack = (g: ReturnType<typeof start>) =>
    g.act({ type: 'attack', attacker: g.find('p1', 'characters', ID), target: g.leader('p2') });

  it('with 4 Life cards the opponent chooses 1 card from their own hand to place at the bottom of their deck (QA-PROMO P-048)', () => {
    const g = start();
    attack(g);
    // The opponent, as owner of the hand, chooses; the attacker's player does not.
    expectDecision(g, 'choose', 'p2');
    pick(g, [g.find('p2', 'hand', V.c2)]);
    while (dec(g)?.kind === 'order') g.act(g.legal().find((a) => a.type === 'order')!);
    expect(hand(g, 'p2')).toEqual([V.c1, V.c3]);
    expect(g.zone('p2', 'deck')).toHaveLength(6);
    expect(
      g
        .zone('p2', 'deck')
        .slice(-1)
        .map((c) => c.card),
    ).toEqual([V.c2]);
  });

  it('boundary: with 3 Life cards nothing is placed', () => {
    const g = start({ life: 3 });
    attack(g);
    expect(hand(g, 'p2')).toHaveLength(3);
    expect(g.zone('p2', 'deck')).toHaveLength(5);
  });

  it('with more than 4 Life cards still exactly 1 card is placed', () => {
    const g = start({ life: 5 });
    attack(g);
    pick(g, [g.find('p2', 'hand', V.c1)]);
    expect(hand(g, 'p2')).toHaveLength(2);
  });

  it('without a DON!! given to Arlong nothing happens', () => {
    const g = start({ don: 0 });
    attack(g);
    expect(hand(g, 'p2')).toHaveLength(3);
    expect(g.zone('p2', 'deck')).toHaveLength(5);
  });

  it('an opponent with an empty hand places nothing and is asked nothing', () => {
    const g = start({ oppHand: [] });
    attack(g);
    expect(dec(g)?.kind).toBe('block');
    expect(g.zone('p2', 'deck')).toHaveLength(5);
  });
});
