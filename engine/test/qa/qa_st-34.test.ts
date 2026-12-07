/**
 * Bandai's official ST34 Q&A (qa_st-34.pdf), checked against the engine. One `it` per ruling, named
 * `Q<n>` after the row in docs/research/qa-audit/qa_st-34.json.
 */
import { describe, expect, it } from 'vitest';
import { applyOp } from '../../src/testing.ts';
import { dec, don, game, option, PLAIN_BLUE, KAIDO, V } from '../cards/helpers.ts';
import { BMP_LEADER, donArea, plantReturnDon } from '../cards/helpers-stg1.ts';

describe('ST34-001 Charlotte Katakuri', () => {
  it('Q1: both Katakuri trigger on the same DON!! return, so the second one cannot be used on a later return', () => {
    const KAT = 'ST34-001';
    const g = game(
      { leader: BMP_LEADER, characters: [KAT, KAT], ...donArea(10) },
      { leader: PLAIN_BLUE },
    );
    plantReturnDon(g, BMP_LEADER);
    const returnOne = () => {
      g.act({ type: 'activate', card: g.leader('p1'), ability: 'planted' });
      while (
        dec(g)?.kind === 'choose' &&
        g
          .legal()
          .some((a) => a.type === 'pick' && typeof a.choice === 'object' && 'from' in a.choice)
      )
        g.act(g.legal().find((a) => a.type === 'pick')!);
    };
    returnOne();
    // Both copies are triggered by the one return: resolve the first adding 1 DON!!, the second adding none.
    let asked = 0;
    while (dec(g)?.kind === 'order' || dec(g)?.kind === 'choose') {
      const d = dec(g)!;
      if (d.kind === 'order') g.act(g.legal().find((a) => a.type === 'order')!);
      else {
        option(g, asked === 0 ? d.options![1]!.id : d.options![d.options!.length - 1]!.id);
        asked++;
      }
    }
    expect(asked).toBe(2);
    const mid = don(g, 'p1');
    // A second return in the same turn: neither copy is offered again.
    g.act({ type: 'activate', card: g.leader('p1'), ability: 'planted' });
    while (dec(g)?.kind === 'choose') g.act(g.legal().find((a) => a.type === 'pick')!);
    expect(dec(g)?.kind).toBe('main');
    expect(don(g, 'p1').rested).toBe(mid.rested);
  });
});

describe('ST34-004 Charlotte Linlin', () => {
  it("Q4: of several effects setting the same Character's base power, the highest value applies (0 and 6000 give 6000)", () => {
    for (const first of [0, 6000]) {
      const g = game(
        { leader: KAIDO, characters: [V.c6] },
        { leader: PLAIN_BLUE, characters: [V.c6] },
      );
      const target = g.find('p2', 'characters', V.c6);
      for (const value of first === 0 ? [0, 6000] : [6000, 0])
        g.state = applyOp(g.state, {
          op: 'modifier',
          mod: {
            kind: 'basePower',
            target,
            amount: value,
            duration: { kind: 'thisTurn', turn: 3 },
            controller: 'p1',
          },
        }).state;
      expect(g.power(target)).toBe(6000);
    }
  });
});
