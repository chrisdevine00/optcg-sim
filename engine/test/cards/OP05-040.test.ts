/** OP05-040 Birdcage (Stage; permanent "do not become active in the Refresh Phases"; [End of Your Turn]). */
import { describe, expect, it } from 'vitest';
import type { InstanceId, PlayerSpec } from '@optcg/engine';
import { applyOp } from '../../src/testing.ts';
import { dec, game, PLAIN_BLUE, V } from './helpers.ts';

const ID = 'OP05-040';
const DOFLAMINGO = 'OP01-060'; // [DON!! x2][When Attacking] only: inert here
const r = (card: string) => ({ card, rested: true });
const mk = (p1: Partial<PlayerSpec> = {}, don = 3) =>
  game(
    {
      leader: DOFLAMINGO,
      stage: ID,
      characters: [r(V.c5), r(V.c6), V.c1],
      costArea: { active: 0, rested: don },
      ...p1,
    },
    { leader: PLAIN_BLUE, characters: [r(V.c5), r(V.c6), V.c2] },
  );
type G = ReturnType<typeof mk>;
const restedOf = (g: G, p: 'p1' | 'p2', id: string) => g.card(g.find(p, 'characters', id)).rested;
const cards = (g: G, p: 'p1' | 'p2', z: 'characters' | 'trash' | 'stage') =>
  g.zone(p, z).map((c) => c.card);

describe('OP05-040 Birdcage', () => {
  it("with a [Donquixote Doflamingo] Leader, cost 5 or less stays rested in the opponent's Refresh Phase", () => {
    const g = mk();
    g.act({ type: 'endTurn' });
    expect(restedOf(g, 'p2', V.c5)).toBe(true);
    expect(restedOf(g, 'p2', V.c6)).toBe(false);
  });

  it('and in your own Refresh Phase; your Leader and DON!! refresh as usual', () => {
    const g = mk({ leader: { card: DOFLAMINGO, rested: true } });
    g.act({ type: 'endTurn' });
    g.act({ type: 'endTurn' });
    expect(restedOf(g, 'p1', V.c5)).toBe(true);
    expect(restedOf(g, 'p1', V.c6)).toBe(false);
    expect(g.card(g.leader('p1')).rested).toBe(false);
  });

  it('with another Leader everything refreshes', () => {
    const g = mk({ leader: PLAIN_BLUE });
    g.act({ type: 'endTurn' });
    expect(restedOf(g, 'p2', V.c5)).toBe(false);
  });

  it('the cost is read at the Refresh Phase: a cost-6 Character with -1 cost stays rested', () => {
    const g = mk();
    // A cost-6 Character of p2 reduced to 5 by a lasting effect.
    const c6 = g.find('p2', 'characters', V.c6);
    g.state = applyCost(g, c6, -1);
    g.act({ type: 'endTurn' });
    expect(restedOf(g, 'p2', V.c6)).toBe(true);
  });

  it('[End of Your Turn] QA-OP05 Q19, Q20: with 10 DON!!, K.O. all rested cost 5 or less (both sides), then trash this Stage; no Doflamingo needed', () => {
    const g = mk({ leader: PLAIN_BLUE }, 10);
    g.act({ type: 'endTurn' });
    expect(dec(g)?.kind).toBe('main');
    expect(cards(g, 'p1', 'characters')).toEqual([V.c6, V.c1]);
    expect(cards(g, 'p2', 'characters')).toEqual([V.c6, V.c2]);
    expect(cards(g, 'p1', 'stage')).toEqual([]);
    expect(cards(g, 'p1', 'trash')).toContain(ID);
  });

  it('with 9 DON!! the End-of-turn effect does nothing; the Stage stays', () => {
    const g = mk({}, 9);
    g.act({ type: 'endTurn' });
    expect(cards(g, 'p1', 'characters')).toEqual([V.c5, V.c6, V.c1]);
    expect(cards(g, 'p1', 'stage')).toEqual([ID]);
  });

  it('reading R5: with 10 DON!! and nothing to K.O., the Stage is still trashed', () => {
    const g = mk({ characters: [V.c1] }, 10);
    g.act({ type: 'endTurn' });
    expect(cards(g, 'p1', 'stage')).toEqual([]);
  });
});

function applyCost(g: G, target: InstanceId, amount: number) {
  return applyOp(g.state, {
    op: 'modifier',
    mod: {
      kind: 'cost',
      target,
      amount,
      duration: { kind: 'untilEndOfOpponentsNextEndPhase', player: 'p1', after: 3 },
      controller: 'p1',
    },
  }).state;
}
