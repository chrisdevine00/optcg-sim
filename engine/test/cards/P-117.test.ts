/** P-117 Nami (Leader). */
import { describe, expect, it } from 'vitest';
import { queries } from '@optcg/engine';
import { loadAllScripts } from '@optcg/cards';
import { deckIssues } from '../../src/index.ts';
import { applyOp } from '../../src/testing.ts';
import { cards } from '../fixtures/index.ts';
import { accept, dec, decline, expectDecision, game, PLAIN_BLUE, times, V } from './helpers.ts';

const ID = 'P-117'; // Leader, 5000, 5 Life, {East Blue}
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

describe('P-117 Nami', () => {
  it('[DON!! x1] when this Leader\'s attack deals damage, you may trash 1 card from the top of your deck', () => {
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

  it('"you may": declined, nothing is trashed', () => {
    const g = mk(1);
    attack(g);
    decline(g);
    expect(g.zone('p1', 'deck')).toHaveLength(10);
    expect(g.zone('p1', 'trash')).toHaveLength(0);
  });

  it('without a DON!! given the ability does not fire', () => {
    const g = mk(0);
    attack(g);
    expectDecision(g, 'trigger', 'p2');
    expect(g.zone('p1', 'deck')).toHaveLength(10);
  });

  it('when your deck is reduced to 0 you win the game instead of losing', () => {
    const g = mk(1, 1);
    attack(g);
    accept(g);
    expect(queries.result(g.state)).toEqual({ winner: 'p1', reason: 'deck out (rule)' });
    const h = mk(0, 0, { turn: 4, activePlayer: 'p2' });
    h.act({ type: 'endTurn' });
    expect(queries.result(h.state)).toEqual({ winner: 'p1', reason: 'deck out (rule)' });
  });

  it('negated, the empty deck loses as usual (the rule is read only while the Leader is not negated)', () => {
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

  it('deck rule: only cards with {East Blue} among their types may be included', async () => {
    await loadAllScripts();
    const bad = (main: string[]) =>
      deckIssues({ leader: ID, main }, cards(), 'free')
        .filter((x) => x.code === 'deckRestriction')
        .flatMap((x) => x.cards);
    // OP03-046 Genzo {East Blue}; EB02-029 Grandpa Ryu {Animal}{East Blue}; EB05-055 {Straw Hat Crew}{East Blue}.
    expect(bad(['OP03-046', 'EB02-029', 'EB05-055'])).toEqual([]);
    expect(bad(['OP03-046', V.c1])).toEqual([V.c1]);
  });
});
