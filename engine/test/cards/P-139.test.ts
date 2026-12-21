/** P-139 Nami. */
import { describe, expect, it } from 'vitest';
import { dec, expectDecision, pick, play, V } from './helpers.ts';
import { finishBattle } from './helpers-w4sb.ts';
import { canPick, mk } from './helpers-prestg2.ts';

const ID = 'P-139';

describe('P-139 Nami', () => {
  it('[On Play]: gives 1 rested DON!! to your Leader or 1 of your Characters', () => {
    const g = mk({ hand: [ID], characters: [V.c1], costArea: { active: 6, rested: 0 } });
    play(g, ID);
    expectDecision(g, 'choose', 'p1');
    expect(canPick(g, g.leader('p1'))).toBe(true);
    expect(canPick(g, g.find('p1', 'characters', V.c1))).toBe(true);
    expect(canPick(g, g.leader('p2'))).toBe(false);
    pick(g, [g.leader('p1')]);
    expect(g.card(g.leader('p1')).don).toBe(1);
  });

  it('[DON!! x1] [When Attacking]: draws 1 card with a DON!! given to her', () => {
    const g = mk({
      characters: [{ card: ID, don: 1 }],
      deck: [V.c4, V.c4],
      costArea: { active: 4, rested: 0 },
    });
    g.act({ type: 'attack', attacker: g.find('p1', 'characters', ID), target: g.leader('p2') });
    expect(g.zone('p1', 'hand').map((c) => c.card)).toEqual([V.c4]);
    finishBattle(g);
  });

  it('without a given DON!! she draws nothing when attacking', () => {
    const g = mk({ characters: [ID], deck: [V.c4, V.c4] });
    g.act({ type: 'attack', attacker: g.find('p1', 'characters', ID), target: g.leader('p2') });
    expect(g.zone('p1', 'hand')).toHaveLength(0);
    expect(dec(g)?.kind).toBe('block');
  });

  it('[When Attacking] does not run when played (no attack)', () => {
    const g = mk({ hand: [ID], deck: [V.c4], costArea: { active: 6, rested: 0 } });
    play(g, ID);
    pick(g, [g.leader('p1')]);
    expect(g.zone('p1', 'hand')).toHaveLength(0);
  });
});
