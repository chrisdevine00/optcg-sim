/** OP04-012 Nefeltari Cobra. */
import { describe, expect, it } from 'vitest';
import { V } from './helpers.ts';
import { koByEffect, mk } from './helpers-a09g1.ts';

const ID = 'OP04-012';
const SANJI = 'OP04-007'; // {Alabasta}, 3000
const pw = (g: ReturnType<typeof mk>, card: string, nth = 0, p: 'p1' | 'p2' = 'p1') =>
  g.power(g.find(p, 'characters', card, nth));

describe('OP04-012 Nefeltari Cobra', () => {
  it('[Your Turn]: your other {Alabasta} Characters gain +1000 power', () => {
    const g = mk({ characters: [ID, SANJI] });
    expect(pw(g, SANJI)).toBe(4000);
  });

  it('not Cobra himself, not other types, not the Leader, not the opponent', () => {
    const g = mk({ leader: 'OP04-001', characters: [ID, V.c3] }, { characters: [SANJI] });
    expect(pw(g, ID)).toBe(0);
    expect(pw(g, V.c3)).toBe(5000);
    expect(g.power(g.leader('p1'))).toBe(5000);
    expect(pw(g, SANJI, 0, 'p2')).toBe(3000);
  });

  it("only on your turn: not during the opponent's turn", () => {
    const g = mk({ characters: [ID, SANJI] });
    g.act({ type: 'endTurn' });
    expect(g.decider).toBe('p2');
    expect(pw(g, SANJI)).toBe(3000);
  });

  it('two Cobras each give the other +1000 (and Sanji +2000)', () => {
    const g = mk({ characters: [ID, ID, SANJI] });
    expect(pw(g, ID, 0)).toBe(1000);
    expect(pw(g, ID, 1)).toBe(1000);
    expect(pw(g, SANJI)).toBe(5000);
  });

  it('stops when Cobra leaves the field', () => {
    const g = mk({ characters: [ID, SANJI] });
    koByEffect(g, 'p1', ID);
    expect(pw(g, SANJI)).toBe(3000);
  });
});
