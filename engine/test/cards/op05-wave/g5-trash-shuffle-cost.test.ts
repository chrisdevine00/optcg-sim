/**
 * OP-05 wave, G5: a cost "return N cards from your trash to your deck and shuffle it" (OP05-080
 * Elizabello II, N = 20). OP-06 wave G2 built the positionless deck move with its shuffle, for the
 * effect and the cost alike, so this gap needed no new runtime: these tests pin the cost shape on
 * a vanilla Character (exactly N, payable with N or more, no order asked, the deck shuffled).
 */
import { describe, expect, it } from 'vitest';
import { withAbilities, type Ability } from '../../../src/testing.ts';
import { accept, dec, game, PLAIN_BLUE, PLAIN_PURPLE, times, V } from '../helpers.ts';
import { expectValid } from '../m6b-w1/probe.ts';

const ab = {
  id: 'w',
  kind: 'auto',
  when: ['whenAttacking'],
  cost: [
    {
      move: { from: 'trash', owner: 'you', pick: { exactly: 20 } },
      to: { zone: 'deck', position: 'shuffle' },
    },
  ],
  effect: [
    {
      do: { power: { target: { from: 'self', owner: 'you' }, amount: 1000, duration: 'battle' } },
    },
  ],
} as unknown as Ability;

const mk = (n: number, seed = 1) => {
  const g = game(
    { leader: PLAIN_PURPLE, characters: [V.c1], trash: [V.c2, ...times(n - 1, V.c3)].slice(0, n) },
    { leader: PLAIN_BLUE },
    { seed },
  );
  g.state = withAbilities(g.state, V.c1, [ab]);
  g.act({ type: 'attack', attacker: g.find('p1', 'characters', V.c1), target: g.leader('p2') });
  return g;
};

describe('G5 a trash-to-deck shuffle cost of exactly N', () => {
  it('validates', () => expectValid([ab]));

  it('with N cards: offered, nothing ordered, the trash emptied and the deck shuffled', () => {
    const g = mk(20);
    expect(dec(g)?.kind).toBe('optional');
    accept(g);
    expect(g.zone('p1', 'trash')).toEqual([]);
    expect(g.zone('p1', 'deck')).toHaveLength(30);
    expect(dec(g)?.kind).toBe('block');
    const at = (seed: number) => {
      const h = mk(20, seed);
      accept(h);
      return h.zone('p1', 'deck').findIndex((c) => c.card === V.c2);
    };
    expect(new Set([1, 2, 3, 4, 5].map(at)).size).toBeGreaterThan(1);
  });

  it('with N - 1 cards it cannot be paid', () => {
    const g = mk(19);
    if (dec(g)?.kind === 'optional')
      expect(g.isLegal({ type: 'optional', accept: true, player: 'p1' })).toBe(false);
    expect(g.zone('p1', 'trash')).toHaveLength(19);
  });
});
