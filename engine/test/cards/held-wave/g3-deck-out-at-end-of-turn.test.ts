/**
 * Held wave, G3: "You do not lose when your deck has 0 cards. You lose at the end of the turn in
 * which your deck becomes 0 cards" (OP15-022 Brook). `rules.deckOutAtEndOfTurn` on the Leader's
 * definition: a deck-out at rule processing, the Leader not negated (QA-OP10 OP10-098), is a loss
 * due at the end of that turn (`State.deckOutDue`), whatever the deck holds then (QA-OP15 Brook).
 * The Leader negated while the deck is still at 0 loses at once; after a refill it does not, and the
 * due loss stands (owner, 2026-12-21, walk-through OP-15.1).
 * Planted on a plain Leader; each test but the controls fails with the gap reverted.
 */
import { describe, expect, it } from 'vitest';
import { queries, type GameState } from '@optcg/engine';
import { validateScript, type CardScript } from '@optcg/cards';
import { applyOp, withAbilities, type Ability } from '../../../src/testing.ts';
import { endCounter, game, pick, PLAIN_BLUE, PLAIN_PURPLE, times, V } from '../helpers.ts';
import { expectValid } from '../m6b-w1/probe.ts';

/** A copy of `state` in which this Leader has the delayed deck-out rule. */
function withRule(state: GameState, cardId: string): GameState {
  const s = state as unknown as { defs: Record<string, object> };
  return {
    ...s,
    defs: { ...s.defs, [cardId]: { ...s.defs[cardId], deckOutAtEndOfTurn: true } },
  } as unknown as GameState;
}

const script = (rules: unknown[]) =>
  ({
    cardId: 'OP15-022',
    textHash: 'x',
    verified: { source: 't', date: '2026-12-21' },
    rules,
    abilities: [],
  }) as unknown as CardScript;

/** [Activate: Main] place 1 card from your trash at the bottom of your deck. */
const putBack = {
  id: 'back',
  kind: 'activate',
  when: 'activateMain',
  effect: [
    {
      do: {
        move: {
          what: { from: 'trash', owner: 'you', pick: { exactly: 1 } },
          to: { zone: 'deck', position: 'bottom' },
        },
      },
    },
  ],
} as unknown as Ability;

type G = ReturnType<typeof game>;
const mk = (
  opts: { rule?: boolean; p2Life?: number; turn?: number; active?: 'p1' | 'p2' } = {},
) => {
  const g = game(
    { leader: PLAIN_PURPLE, deck: [], trash: times(3, V.c1) },
    { leader: PLAIN_BLUE, life: times(opts.p2Life ?? 3, V.c2) },
    { turn: opts.turn ?? 3, activePlayer: opts.active ?? 'p1' },
  );
  if (opts.rule !== false) g.state = withRule(g.state, PLAIN_PURPLE);
  return g;
};
const drawP1 = (g: G): void => {
  g.state = applyOp(g.state, { op: 'draw', player: 'p1', n: 1 }).state;
};
const negateLeader = (g: G): void => {
  g.state = applyOp(g.state, {
    op: 'modifier',
    mod: {
      kind: 'negate',
      target: g.leader('p1'),
      duration: { kind: 'thisTurn', turn: queries.turn(g.state).number },
      controller: 'p2',
    },
  }).state;
};

describe('G3 "you lose at the end of the turn in which your deck becomes 0 cards"', () => {
  it('validates; refuses another value', () => {
    expect(validateScript(script([{ deckOutAtEndOfTurn: true }]))).toEqual([]);
    expect(validateScript(script([{ deckOutAtEndOfTurn: 1 }]))).not.toEqual([]);
    expectValid([putBack]);
  });

  it('without the rule the deck-out loses at once (control)', () => {
    const g = mk({ rule: false });
    drawP1(g);
    expect(queries.result(g.state)).toEqual({ winner: 'p2', reason: 'deck out' });
  });

  it('its deck reaches 0 on its turn: the game goes on, and it loses as the turn ends', () => {
    const g = mk();
    drawP1(g);
    expect(queries.result(g.state)).toBeNull();
    expect(queries.deckOutDue(g.state)).toEqual(['p1']);
    expect(queries.decision(g.state)).toMatchObject({ kind: 'main', player: 'p1' });
    drawP1(g); // touched again the same turn: still only due
    expect(queries.result(g.state)).toBeNull();
    g.act({ type: 'endTurn' });
    expect(queries.result(g.state)).toEqual({ winner: 'p2', reason: 'deck out at end of turn' });
  });

  it('QA-OP15 Brook: a card put back in the deck does not save it', () => {
    const g = mk();
    g.state = withAbilities(g.state, PLAIN_PURPLE, [putBack]);
    g.state = withRule(g.state, PLAIN_PURPLE);
    drawP1(g);
    g.act({ type: 'activate', card: g.leader('p1'), ability: 'back' });
    if (queries.decision(g.state)?.kind !== 'main') pick(g, [g.zone('p1', 'trash')[0]!.instance]);
    expect(g.zone('p1', 'deck')).toHaveLength(1);
    g.act({ type: 'endTurn' });
    expect(queries.result(g.state)).toEqual({ winner: 'p2', reason: 'deck out at end of turn' });
  });

  it("its deck reaches 0 on the opponent's turn: it loses at the end of that turn", () => {
    const g = mk({ turn: 2, active: 'p2' });
    drawP1(g);
    expect(queries.result(g.state)).toBeNull();
    g.act({ type: 'endTurn' });
    expect(queries.result(g.state)).toEqual({ winner: 'p2', reason: 'deck out at end of turn' });
  });

  it('QA-OP10 OP10-098: the Leader negated when the deck reaches 0: it loses at once', () => {
    const g = mk();
    negateLeader(g);
    drawP1(g);
    expect(queries.result(g.state)).toEqual({ winner: 'p2', reason: 'deck out' });
  });

  it('owner (2026-12-21): the Leader negated while the deck is at 0: it loses at once', () => {
    const g = mk();
    drawP1(g);
    expect(queries.result(g.state)).toBeNull();
    negateLeader(g);
    expect(queries.result(g.state)).toEqual({ winner: 'p2', reason: 'deck out' });
  });

  it('owner (2026-12-21): a card put back, then the Leader negated: no loss at once, it loses as the turn ends', () => {
    const g = mk();
    g.state = withAbilities(g.state, PLAIN_PURPLE, [putBack]);
    g.state = withRule(g.state, PLAIN_PURPLE);
    drawP1(g);
    g.act({ type: 'activate', card: g.leader('p1'), ability: 'back' });
    if (queries.decision(g.state)?.kind !== 'main') pick(g, [g.zone('p1', 'trash')[0]!.instance]);
    expect(g.zone('p1', 'deck')).toHaveLength(1);
    negateLeader(g);
    expect(queries.result(g.state)).toBeNull();
    expect(queries.deckOutDue(g.state)).toEqual(['p1']);
    g.act({ type: 'endTurn' });
    expect(queries.result(g.state)).toEqual({ winner: 'p2', reason: 'deck out at end of turn' });
  });

  it('it defeats the opponent before the turn ends: it wins', () => {
    const g = mk({ p2Life: 0 });
    drawP1(g);
    g.act({ type: 'attack', attacker: g.leader('p1'), target: g.leader('p2') });
    g.act({ type: 'block', blocker: null });
    endCounter(g);
    expect(queries.result(g.state)).toMatchObject({ winner: 'p1' });
  });
});
