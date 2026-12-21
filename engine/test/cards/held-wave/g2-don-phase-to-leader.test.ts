/**
 * Held wave, G2: "If you have any DON!! cards on your field, 1 DON!! card placed during your DON!!
 * Phase is given to your Leader" (OP13-003 Gol.D.Roger). `rules.donPhaseToLeader` on the Leader's
 * definition: in the DON!! Phase, with DON!! on the field before placing (QA-OP13 Q4), 1 placed
 * DON!! is given to the Leader, firing `donGiven` watchers (audit R8); a negated Leader gives none.
 * Planted on a plain Leader; each test but the controls fails with the gap reverted.
 */
import { describe, expect, it } from 'vitest';
import { queries, type GameState } from '@optcg/engine';
import { validateScript, type CardScript } from '@optcg/cards';
import { applyOp, withAbilities, type Ability } from '../../../src/testing.ts';
import { don, game, hand, PLAIN_BLUE, PLAIN_PURPLE } from '../helpers.ts';

/** A copy of `state` in which this Leader has the DON!! Phase rule. */
function withRule(state: GameState, cardId: string): GameState {
  const s = state as unknown as { defs: Record<string, object> };
  return {
    ...s,
    defs: { ...s.defs, [cardId]: { ...s.defs[cardId], donPhaseToLeader: 1 } },
  } as unknown as GameState;
}

const script = (rules: unknown[]) =>
  ({
    cardId: 'OP13-003',
    textHash: 'x',
    verified: { source: 't', date: '2026-12-21' },
    rules,
    abilities: [],
  }) as unknown as CardScript;

type G = ReturnType<typeof game>;
/** p2's turn 2; p1 owns `active` DON!! in the cost area, and the rule unless `rule` is false. */
const mk = (active: number, opts: { rule?: boolean } = {}): G => {
  const g = game(
    { leader: PLAIN_PURPLE, costArea: { active, rested: 0 } },
    { leader: PLAIN_BLUE },
    { turn: 2, activePlayer: 'p2' },
  );
  if (opts.rule !== false) g.state = withRule(g.state, PLAIN_PURPLE);
  return g;
};
const toP1 = (g: G): void => {
  g.act({ type: 'endTurn' });
  expect(queries.decision(g.state)).toMatchObject({ kind: 'main', player: 'p1' });
};
const leaderDon = (g: G): number => queries.card(g.state, g.leader('p1')).don;

describe('G2 "1 DON!! card placed during your DON!! Phase is given to your Leader"', () => {
  it('validates; refuses another value', () => {
    expect(validateScript(script([{ donPhaseToLeader: 1 }]))).toEqual([]);
    expect(validateScript(script([{ donPhaseToLeader: 2 }]))).not.toEqual([]);
    expect(validateScript(script([{ donPhaseToLeader: true }]))).not.toEqual([]);
  });

  it('with DON!! on the field: 2 placed, 1 given to the Leader, 1 active in the cost area', () => {
    const g = mk(3);
    toP1(g);
    expect(leaderDon(g)).toBe(1);
    expect(don(g, 'p1')).toMatchObject({ active: 4, given: 1, deck: 5 });
  });

  it('without the rule nothing is given (control)', () => {
    const g = mk(3, { rule: false });
    toP1(g);
    expect(leaderDon(g)).toBe(0);
    expect(don(g, 'p1')).toMatchObject({ active: 5, given: 0 });
  });

  it('QA-OP13 Q4: no DON!! on the field before placing: nothing is given (control)', () => {
    const g = mk(0);
    toP1(g);
    expect(leaderDon(g)).toBe(0);
    expect(don(g, 'p1')).toMatchObject({ active: 2, given: 0 });
  });

  it('9 DON!! on the field, a DON!! deck of 1: the one card placed is given', () => {
    const g = mk(9);
    toP1(g);
    expect(leaderDon(g)).toBe(1);
    expect(don(g, 'p1')).toMatchObject({ active: 9, given: 1, deck: 0 });
  });

  it('a negated Leader gives nothing', () => {
    const g = mk(3);
    g.state = applyOp(g.state, {
      op: 'modifier',
      mod: {
        kind: 'negate',
        target: g.leader('p1'),
        duration: { kind: 'thisTurn', turn: 3 },
        controller: 'p2',
      },
    }).state;
    toP1(g);
    expect(leaderDon(g)).toBe(0);
  });

  it('R8: the give fires a "when DON!! is given" watcher once', () => {
    const g = mk(3);
    const watch = {
      id: 'w',
      kind: 'auto',
      when: [{ event: 'donGiven', to: { from: 'self', owner: 'you' } }],
      effect: [{ do: { draw: 1 } }],
    } as unknown as Ability;
    g.state = withAbilities(g.state, PLAIN_PURPLE, [watch]);
    g.state = withRule(g.state, PLAIN_PURPLE);
    const n = hand(g, 'p1').length;
    toP1(g);
    expect(hand(g, 'p1').length).toBe(n + 2); // the Draw Phase card and the watcher's
  });
});
