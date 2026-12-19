/**
 * OP-03 wave, G2: "When your deck is reduced to 0, you win the game instead of losing, according to
 * the rules" (OP03-040 Nami). `rules.deckOutWins` on the Leader makes `ruleProcessing` read a
 * deck-out of its player as a win (audit R23). Planted on a plain Leader; each test but the
 * controls fails with the gap reverted.
 */
import { describe, expect, it } from 'vitest';
import { queries, type GameState } from '@optcg/engine';
import { validateScript, type CardScript } from '@optcg/cards';
import { applyOp } from '../../../src/testing.ts';
import { game, PLAIN_BLUE, PLAIN_PURPLE, times, V } from '../helpers.ts';

/** A copy of `state` in which this Leader has the deck-out rule. */
function withRule(state: GameState, cardId: string): GameState {
  const s = state as unknown as { defs: Record<string, object> };
  return {
    ...s,
    defs: { ...s.defs, [cardId]: { ...s.defs[cardId], deckOutWins: true } },
  } as unknown as GameState;
}

const script = (rules: unknown[]) =>
  ({
    cardId: 'OP03-040',
    textHash: 'x',
    verified: { source: 't', date: '2026-12-19' },
    rules,
    abilities: [],
  }) as unknown as CardScript;

const mk = (deck1: number, deck2 = 5, extra = {}) => {
  const g = game(
    { leader: PLAIN_PURPLE, deck: times(deck1, V.c1) },
    { leader: PLAIN_BLUE, deck: times(deck2, V.c2) },
    extra,
  );
  g.state = withRule(g.state, PLAIN_PURPLE);
  return g;
};

describe('G2 "when your deck is reduced to 0, you win instead of losing"', () => {
  it('validates; refuses another value', () => {
    expect(validateScript(script([{ deckOutWins: true }]))).toEqual([]);
    expect(validateScript(script([{ deckOutWins: false }]))).not.toEqual([]);
  });

  it('its player draws from an empty deck: it wins at once', () => {
    const g = mk(0);
    g.state = applyOp(g.state, { op: 'draw', player: 'p1', n: 1 }).state;
    expect(queries.result(g.state)).toEqual({ winner: 'p1', reason: 'deck out (rule)' });
  });

  it('it decks out in its own Draw Phase: it wins', () => {
    const g = mk(0, 5, { turn: 4, activePlayer: 'p2' });
    g.act({ type: 'endTurn' });
    expect(queries.result(g.state)).toEqual({ winner: 'p1', reason: 'deck out (rule)' });
  });

  it("the opponent's deck-out is still the opponent's loss", () => {
    const g = mk(5, 0);
    g.state = applyOp(g.state, { op: 'draw', player: 'p2', n: 1 }).state;
    expect(queries.result(g.state)).toEqual({ winner: 'p1', reason: 'deck out' });
  });

  it('both decks reach 0 at one check: it wins (R23); without the rule both lose (control)', () => {
    const g = mk(1, 1);
    g.state = applyOp(g.state, { op: 'millBoth', n: 1 }).state;
    expect(queries.result(g.state)).toEqual({ winner: 'p1', reason: 'deck out (rule)' });
    const c = game({ leader: PLAIN_PURPLE, deck: [V.c1] }, { leader: PLAIN_BLUE, deck: [V.c2] });
    c.state = applyOp(c.state, { op: 'millBoth', n: 1 }).state;
    expect(queries.result(c.state)).toEqual({ draw: 'bothLost' });
  });

  it('QA-OP09 Q28: a negated Leader with the rule whose deck reaches 0 loses', () => {
    const g = mk(0);
    g.state = applyOp(g.state, {
      op: 'modifier',
      mod: {
        kind: 'negate',
        target: g.leader('p1'),
        duration: { kind: 'thisTurn', turn: 3 },
        controller: 'p2',
      },
    }).state;
    g.state = applyOp(g.state, { op: 'draw', player: 'p1', n: 1 }).state;
    expect(queries.result(g.state)).toEqual({ winner: 'p2', reason: 'deck out' });
  });
});
