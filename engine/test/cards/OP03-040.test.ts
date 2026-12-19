/** OP03-040 Nami (Leader). */
import { describe, expect, it } from 'vitest';
import { queries } from '@optcg/engine';
import { applyOp } from '../../src/testing.ts';
import { accept, dec, decline, expectDecision, game, PLAIN_BLUE, times, V } from './helpers.ts';

const ID = 'OP03-040'; // Leader, 5000
const mk = (don: number, deck = 10, extra = {}) =>
  game(
    { leader: { card: ID, don }, deck: times(deck, V.c1) },
    { leader: PLAIN_BLUE, deck: times(5, V.c2) },
    extra,
  );
type G = ReturnType<typeof mk>;
const attack = (g: G) => {
  g.act({ type: 'attack', attacker: g.leader('p1'), target: g.leader('p2') });
  g.act({ type: 'block', blocker: null });
  g.act({ type: 'endCounter' });
};

describe('OP03-040 Nami', () => {
  it('QA-OP03 Q16: the Life card is checked, this effect resolves, then the [Trigger] decision', () => {
    const g = mk(1);
    attack(g);
    expectDecision(g, 'optional', 'p1');
    accept(g);
    expect(g.zone('p1', 'deck')).toHaveLength(9);
    expect(g.zone('p1', 'trash').map((c) => c.card)).toEqual([V.c1]);
    expectDecision(g, 'trigger', 'p2');
    g.act({ type: 'trigger', activate: false });
    expect(g.zone('p2', 'life')).toHaveLength(2);
    expect(dec(g)).toMatchObject({ kind: 'main', player: 'p1' });
  });

  it('declined, or with no DON!! given, nothing is trashed', () => {
    const g = mk(1);
    attack(g);
    decline(g);
    expect(g.zone('p1', 'deck')).toHaveLength(10);
    expectDecision(g, 'trigger', 'p2');
    const h = mk(0);
    attack(h);
    expectDecision(h, 'trigger', 'p2');
    expect(h.zone('p1', 'deck')).toHaveLength(10);
  });

  it('R23: her own trash of her last card wins the game instead of losing it', () => {
    const g = mk(1, 1);
    attack(g);
    accept(g);
    expect(queries.result(g.state)).toEqual({ winner: 'p1', reason: 'deck out (rule)' });
  });

  it('R23: a Draw Phase with an empty deck wins the game', () => {
    const g = mk(0, 0, { turn: 4, activePlayer: 'p2' });
    g.act({ type: 'endTurn' });
    expect(queries.result(g.state)).toEqual({ winner: 'p1', reason: 'deck out (rule)' });
  });

  it("R23: the opponent's deck-out is still their loss; both at one check, Nami wins", () => {
    const g = game({ leader: ID, deck: [V.c1] }, { leader: PLAIN_BLUE, deck: [V.c2] });
    g.state = applyOp(g.state, { op: 'millBoth', n: 1 }).state;
    expect(queries.result(g.state)).toEqual({ winner: 'p1', reason: 'deck out (rule)' });
    const h = game({ leader: ID }, { leader: PLAIN_BLUE, deck: [] });
    h.state = applyOp(h.state, { op: 'draw', player: 'p2', n: 1 }).state;
    expect(queries.result(h.state)).toEqual({ winner: 'p1', reason: 'deck out' });
  });

  it('QA-OP09 Q28: negated, her empty deck loses the game', () => {
    const g = mk(0, 0);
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
