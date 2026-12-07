/**
 * Bandai's official OP08 Q&A (qa_op08.pdf), checked against the engine. One `it` per ruling, named
 * `Q<n>` after the row in docs/research/qa-audit/qa_op08.json.
 */
import { describe, expect, it } from 'vitest';
import { applyOp } from '../../src/testing.ts';
import { addMost, dec, don, expectDecision, game, play, PLAIN_BLUE, V } from '../cards/helpers.ts';
import { RGL } from '../cards/helpers-rgl-penel.ts';
import { BMP_LEADER } from '../cards/helpers-stg1.ts';

describe('OP08-036 Electrical Luna', () => {
  it('Q5: a Character that was active when the Event resolved and is rested later still becomes active in the next Refresh Phase', () => {
    const g = game(
      { leader: RGL, hand: ['OP08-036'], costArea: { active: 3, rested: 0 } },
      { leader: PLAIN_BLUE, characters: [V.c3] },
    );
    play(g, 'OP08-036');
    const id = g.find('p2', 'characters', V.c3);
    g.state = applyOp(g.state, { op: 'rest', card: id }).state;
    expect(g.card(id).rested).toBe(true);
    g.act({ type: 'endTurn' });
    expect(g.card(id).rested).toBe(false);
  });
});

describe('OP08-074 Black Maria', () => {
  it('Q18: DON!! returned at the end of the turn by this effect can trigger "when a DON!! card is returned" effects (ST34-001 Katakuri)', () => {
    const g = game(
      {
        leader: BMP_LEADER,
        characters: ['OP08-074', 'ST34-001'],
        costArea: { active: 3, rested: 0 },
      },
      { leader: PLAIN_BLUE, costArea: { active: 4, rested: 0 } },
    );
    g.act({ type: 'activate', card: g.find('p1', 'characters', 'OP08-074'), ability: 'ramp' });
    addMost(g);
    g.act({ type: 'endTurn' });
    // 8 DON!! against 4: return 4 (a choice by location); Katakuri's effect is then triggered.
    while (
      dec(g)?.kind === 'choose' &&
      g.legal().some((a) => a.type === 'pick' && typeof a.choice === 'object' && 'from' in a.choice)
    )
      g.act(g.legal().find((a) => a.type === 'pick')!);
    const d = expectDecision(g, 'choose', 'p1');
    expect(d.prompt).toMatch(/Katakuri|DON!!/);
    expect(d.source?.card).toBe('ST34-001');
    addMost(g);
    expect(don(g, 'p1').rested).toBeGreaterThan(0);
  });
});
