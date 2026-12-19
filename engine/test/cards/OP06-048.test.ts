/** OP06-048 Zeff. */
import { describe, expect, it } from 'vitest';
import {
  accept,
  dec,
  decline,
  endCounter,
  expectDecision,
  game,
  passBlock,
  PLAIN_BLUE,
  V,
} from './helpers.ts';
import { applyOp, withAbilities, withKeywords, type Ability } from '../../src/testing.ts';
import { COUNTER_EVENT, CROCODILE, EB_LEADER, RED_LEADER } from './helpers-op06g2.ts';

const ID = 'OP06-048';
const BLOCKER = 'OP06-032';
const deck = () => [V.c1, V.c2, V.c3, V.c4, V.c5, V.c6, V.c7, V.c1];

/** p1's turn: V.c7 attacks p2's Leader; p2 is at the Block Step with a [Blocker] and a Counter Event. */
const start = (leader: string = EB_LEADER, blocker: string = BLOCKER) => {
  const g = game(
    { leader, characters: [ID, V.c7], deck: deck() },
    {
      leader: PLAIN_BLUE,
      characters: [blocker],
      hand: [COUNTER_EVENT],
      costArea: { active: 2, rested: 0 },
    },
  );
  g.act({ type: 'attack', attacker: g.find('p1', 'characters', V.c7), target: g.leader('p2') });
  expectDecision(g, 'block', 'p2');
  return g;
};
const block = (g: ReturnType<typeof start>, blocker: string = BLOCKER) =>
  g.act({ type: 'block', blocker: g.find('p2', 'characters', blocker) });

describe('OP06-048 Zeff', () => {
  it('when your opponent activates [Blocker] and your Leader is {East Blue}, you may trash 4 cards from the top of your deck', () => {
    const g = start();
    block(g);
    accept(g);
    expect(g.zone('p1', 'trash').map((c) => c.card)).toEqual([V.c4, V.c3, V.c2, V.c1]);
    expect(g.zone('p1', 'deck')).toHaveLength(4);
  });

  it('may decline', () => {
    const g = start();
    block(g);
    decline(g);
    expect(g.zone('p1', 'deck')).toHaveLength(8);
    expect(g.zone('p1', 'trash')).toHaveLength(0);
  });

  it('when your opponent activates an Event it also fires (one ability for both timings)', () => {
    const g = start();
    passBlock(g);
    expectDecision(g, 'counter', 'p2');
    g.act({ type: 'activate', card: g.find('p2', 'hand', COUNTER_EVENT), ability: 'counter' });
    accept(g);
    expect(g.zone('p1', 'trash')).toHaveLength(4);
  });

  it("Q21: an Event's [Trigger] is not an activation", () => {
    const g = game(
      { leader: EB_LEADER, characters: [ID, V.c7], deck: deck() },
      { leader: PLAIN_BLUE, life: ['OP06-040', V.c1, V.c1] },
    );
    g.act({ type: 'attack', attacker: g.find('p1', 'characters', V.c7), target: g.leader('p2') });
    passBlock(g);
    endCounter(g);
    expectDecision(g, 'trigger', 'p2');
    g.act({ type: 'trigger', activate: true });
    while (dec(g)?.kind === 'choose') g.act({ type: 'done' });
    expect(dec(g)?.kind).not.toBe('optional');
    expect(g.zone('p1', 'deck')).toHaveLength(8);
  });

  it('does nothing when your Leader does not have the {East Blue} type', () => {
    const g = start(RED_LEADER);
    block(g);
    expect(dec(g)?.kind).not.toBe('optional');
    expect(g.zone('p1', 'deck')).toHaveLength(8);
  });

  it('Q22: Zeff trashes 4 first, then an opponent [On Block] effect may place Zeff at the deck bottom', () => {
    const g = start(EB_LEADER, CROCODILE);
    // Planted [On Block] of the opponent's Blocker: place a Character of cost 2 or less at the deck bottom.
    g.state = withAbilities(g.state, CROCODILE, [
      {
        id: 'blk',
        kind: 'auto',
        when: ['onBlock'],
        effect: [
          {
            do: {
              move: {
                what: {
                  from: 'characters',
                  owner: 'opponent',
                  filter: { cost: { lte: 2 } },
                  pick: { upTo: 1 },
                },
                to: { zone: 'deck', position: 'bottom' },
              },
            },
          },
        ],
      } as unknown as Ability,
    ]);
    g.state = withKeywords(g.state, CROCODILE, ['Blocker']);
    // Zeff's cost is 2 or less (a stand-in for the official question's cost reduction).
    g.state = applyOp(g.state, {
      op: 'modifier',
      mod: {
        kind: 'cost',
        target: g.find('p1', 'characters', ID),
        amount: -1,
        duration: { kind: 'thisTurn', turn: 3 },
        controller: 'p1',
      },
    }).state;
    block(g, CROCODILE);
    accept(g);
    expect(g.zone('p1', 'trash')).toHaveLength(4);
    // Then the opponent's [On Block] resolves: Zeff goes to the bottom of the deck.
    if (dec(g)?.kind === 'choose') g.act(g.legal().find((a) => a.type === 'pick')!);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([V.c7]);
    expect(g.zone('p1', 'deck').at(-1)!.card).toBe(ID);
  });
});
