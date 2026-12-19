/** OP06-042 Vinsmoke Reiju (Leader). */
import { describe, expect, it } from 'vitest';
import { don, expectDecision, game, hand, passBlock, PLAIN_BLUE, V } from './helpers.ts';
import { withAbilities, type Ability } from '../../src/testing.ts';
import { COUNTER_EVENT } from './helpers-op06g2.ts';
import { activate } from './helpers-op06g2.ts';
import type { TestGame } from '../fixtures/index.ts';

const ID = 'OP06-042';

/** p1 (Reiju) has a Character whose planted [Activate: Main] returns `n` DON!! of p1 to the DON!! deck. */
function mine(n = 1, handCards: string[] = []): TestGame {
  const g = game(
    {
      leader: ID,
      characters: [V.c1],
      hand: handCards,
      deck: [V.c2, V.c3, V.c4, V.c5],
      costArea: { active: 5, rested: 0 },
    },
    { leader: PLAIN_BLUE },
  );
  g.state = withAbilities(g.state, V.c1, [
    {
      id: 'ret',
      kind: 'activate',
      when: 'activateMain',
      effect: [{ do: { returnDon: { n } } }],
    } as unknown as Ability,
  ]);
  return g;
}

describe('OP06-042 Vinsmoke Reiju', () => {
  it('[Your Turn] [Once Per Turn] when a DON!! card of yours is returned to the DON!! deck, draws 1', () => {
    const g = mine();
    activate(g, g.find('p1', 'characters', V.c1), 'ret');
    // The DON!! to return may be chosen.
    while (g.legal().some((a) => a.type === 'pick'))
      g.act(g.legal().find((a) => a.type === 'pick')!);
    expect(hand(g, 'p1')).toEqual([V.c2]);
  });

  it('is Once Per Turn: a second return the same turn draws nothing', () => {
    const g = mine();
    const c = g.find('p1', 'characters', V.c1);
    const run = () => {
      activate(g, c, 'ret');
      while (g.legal().some((a) => a.type === 'pick'))
        g.act(g.legal().find((a) => a.type === 'pick')!);
    };
    run();
    // Set the Character active again by a second Character is not needed: a rested-free ability is reusable only once; plant a second one.
    expect(hand(g, 'p1')).toHaveLength(1);
    g.state = withAbilities(g.state, V.c1, [
      {
        id: 'ret2',
        kind: 'activate',
        when: 'activateMain',
        effect: [{ do: { returnDon: { n: 1 } } }],
      } as unknown as Ability,
    ]);
    activate(g, c, 'ret2');
    while (g.legal().some((a) => a.type === 'pick'))
      g.act(g.legal().find((a) => a.type === 'pick')!);
    expect(hand(g, 'p1')).toHaveLength(1);
  });

  it("Q18: a DON!! card returned by an opponent's effect also draws", () => {
    const g = game(
      { leader: ID, characters: [V.c4], deck: [V.c2, V.c3], costArea: { active: 5, rested: 0 } },
      { leader: PLAIN_BLUE, hand: [COUNTER_EVENT], costArea: { active: 2, rested: 0 } },
    );
    g.state = withAbilities(g.state, COUNTER_EVENT, [
      {
        id: 'counter',
        kind: 'activate',
        when: 'counter',
        effect: [{ do: { returnDon: { n: 1, player: 'opponent' } } }],
      } as unknown as Ability,
    ]);
    g.act({ type: 'attack', attacker: g.find('p1', 'characters', V.c4), target: g.leader('p2') });
    passBlock(g);
    expectDecision(g, 'counter', 'p2');
    g.act({ type: 'activate', card: g.find('p2', 'hand', COUNTER_EVENT), ability: 'counter' });
    while (g.legal().some((a) => a.type === 'pick'))
      g.act(g.legal().find((a) => a.type === 'pick')!);
    expect(hand(g, 'p1')).toEqual([V.c2]);
  });

  it('Q60: the draw has no hand limit (8 cards in hand is fine)', () => {
    const g = mine(1, [V.c1, V.c1, V.c1, V.c1, V.c1, V.c1, V.c1]);
    activate(g, g.find('p1', 'characters', V.c1), 'ret');
    while (g.legal().some((a) => a.type === 'pick'))
      g.act(g.legal().find((a) => a.type === 'pick')!);
    expect(g.zone('p1', 'hand')).toHaveLength(8);
  });

  it("does not draw on the opponent's turn", () => {
    const g = game(
      { leader: ID, characters: [V.c1], deck: [V.c2, V.c3], costArea: { active: 5, rested: 0 } },
      { leader: PLAIN_BLUE },
      { turn: 4, activePlayer: 'p2' },
    );
    // p1's DON!! returned by an effect on p2's turn: plant on p2's Leader.
    g.state = withAbilities(g.state, PLAIN_BLUE, [
      {
        id: 'ret',
        kind: 'activate',
        when: 'activateMain',
        effect: [{ do: { returnDon: { n: 1, player: 'opponent' } } }],
      } as unknown as Ability,
    ]);
    g.act({ type: 'activate', card: g.leader('p2'), ability: 'ret' });
    while (g.legal().some((a) => a.type === 'pick'))
      g.act(g.legal().find((a) => a.type === 'pick')!);
    expect(don(g, 'p1').active + don(g, 'p1').rested).toBe(4);
    expect(hand(g, 'p1')).toEqual([]);
  });
});
