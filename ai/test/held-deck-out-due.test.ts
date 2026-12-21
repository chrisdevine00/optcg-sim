/**
 * Held wave G3 (OP15-022 Brook, "you lose at the end of the turn in which your deck becomes 0
 * cards"): a deck-out delayed to the end of the turn ends no game at once, so the evaluation reads
 * the due loss (`queries.deckOutDue`) as lost, not as a short deck. Every other game has no due loss.
 */
import { describe, expect, it } from 'vitest';
import { queries, type GameState } from '@optcg/engine';
import { applyOp } from '../../engine/src/testing.ts';
import { evaluate, type EvalContext } from '../src/search/heuristic.ts';
import { cardMap } from './support.ts';
import { start } from './support/scenario.ts';

const ctx = (me: 'p1' | 'p2'): EvalContext => ({
  me,
  first: true,
  playbook: null,
  cards: cardMap(),
  oppAvgCounter: 0,
});

function pos(rule: boolean): GameState {
  let s = start({
    seed: 1,
    turn: 3,
    activePlayer: 'p1',
    firstPlayer: 'p1',
    p1: { leader: 'ST04-001', deck: [], life: ['OP02-060'] },
    p2: { leader: 'ST03-001', deck: ['OP02-060', 'OP02-060'], life: ['OP02-060'] },
  });
  if (rule) {
    const x = s as unknown as { defs: Record<string, object> };
    s = {
      ...x,
      defs: { ...x.defs, 'ST04-001': { ...x.defs['ST04-001'], deckOutAtEndOfTurn: true } },
    } as unknown as GameState;
  }
  return applyOp(s, { op: 'draw', player: 'p1', n: 1 }).state;
}

describe('held wave G3: the evaluation reads a due deck-out', () => {
  it('a due loss scores as lost for its player and won for the other', () => {
    const s = pos(true);
    expect(queries.result(s)).toBeNull();
    expect(queries.deckOutDue(s)).toEqual(['p1']);
    expect(evaluate(s, ctx('p1')).result).toBeLessThan(0);
    expect(evaluate(s, ctx('p2')).result).toBeGreaterThan(0);
  });

  it('without the rule the game is over, and no due loss is reported (control)', () => {
    const s = pos(false);
    expect(queries.result(s)).toEqual({ winner: 'p2', reason: 'deck out' });
    expect(queries.deckOutDue(s)).toEqual([]);
  });
});
