/** OP04-011 Nami. */
import { describe, expect, it } from 'vitest';
import { dec, expectDecision, V } from './helpers.ts';
import { attackLeader, finishBattle, mk } from './helpers-a09g1.ts';

const ID = 'OP04-011';
const EVENT = 'OP03-056';
const start = (deck: string[]) => {
  const g = mk({ characters: [ID], deck });
  attackLeader(g, g.find('p1', 'characters', ID));
  return g;
};
const nami = (g: ReturnType<typeof mk>) => g.power(g.find('p1', 'characters', ID));
const deck = (g: ReturnType<typeof mk>) => g.zone('p1', 'deck').map((c) => c.card);

describe('OP04-011 Nami', () => {
  it('[When Attacking]: reveals the top card; a Character with 6000 power or more gives +3000 this turn; the card goes to the bottom', () => {
    const g = start([V.c5, V.c1, V.c2]);
    expect(nami(g)).toBe(6000);
    expect(deck(g)).toEqual([V.c1, V.c2, V.c5]);
  });

  it('exactly 6000 qualifies (inclusive)', () => {
    const g = start([V.c4, V.c1]);
    expect(nami(g)).toBe(6000);
  });

  it('owner (2026-12-21): a Character with less than 6000 power gives nothing and stays on top (QA-EB01 Q12, CR 4-10-2)', () => {
    const g = start([V.c3, V.c1, V.c2]);
    expect(nami(g)).toBe(3000);
    expect(deck(g)).toEqual([V.c3, V.c1, V.c2]);
  });

  it('owner (2026-12-21): a non-Character card (an Event) gives nothing and stays on top', () => {
    const g = start([EVENT, V.c1]);
    expect(nami(g)).toBe(3000);
    expect(deck(g)).toEqual([EVENT, V.c1]);
  });

  it('QA-OP04 Q8: the reveal is mandatory (no prompt to decline it)', () => {
    const g = start([V.c5, V.c1]);
    expect(dec(g)?.kind).not.toBe('optional');
    expectDecision(g, 'block', 'p2');
  });

  it('the +3000 lasts the turn and not longer', () => {
    const g = start([V.c5, V.c1]);
    finishBattle(g);
    expect(nami(g)).toBe(6000);
    g.act({ type: 'endTurn' });
    g.act({ type: 'endTurn' });
    expect(nami(g)).toBe(3000);
  });
});
