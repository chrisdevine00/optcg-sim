/** P-001 Monkey.D.Luffy. */
import { describe, expect, it } from 'vitest';
import { attack, canAttackLeader, mk, V } from './helpers-st0109g4.ts';
import { plantOppReturnOnAttack, settleDon } from './helpers-st1011g1.ts';
import { dec, endCounter, expectDecision, passBlock } from './helpers.ts';

const ID = 'P-001';
const luffy = (don: number, costArea = { active: 7, rested: 0 }) =>
  mk(
    { characters: [{ card: ID, don, playedThisTurn: true }], costArea },
    { life: [V.c1, V.c1, V.c1] },
  );
const rush = (g: ReturnType<typeof luffy>) =>
  g.card(g.find('p1', 'characters', ID)).keywords.includes('Rush');

describe('P-001 Monkey.D.Luffy', () => {
  it('[DON!! x2]: with 2 DON!! given, has [Rush] and can attack the turn it was played', () => {
    const g = luffy(2);
    expect(rush(g)).toBe(true);
    expect(canAttackLeader(g, g.find('p1', 'characters', ID))).toBe(true);
  });

  it('"x2" means 2 or more: 3 DON!! still gives [Rush]', () => {
    expect(rush(luffy(3))).toBe(true);
  });

  it('with 1 or 0 DON!! given it has no [Rush] and cannot attack the turn it was played', () => {
    for (const n of [0, 1]) {
      const g = luffy(n);
      expect(rush(g)).toBe(false);
      expect(canAttackLeader(g, g.find('p1', 'characters', ID))).toBe(false);
    }
  });

  it('QA-PROMO Q1: an attack on the turn it was played goes on after the DON!! are returned', () => {
    const g = luffy(2, { active: 0, rested: 0 });
    plantOppReturnOnAttack(g);
    attack(g, g.find('p1', 'characters', ID));
    settleDon(g);
    expect(g.card(g.find('p1', 'characters', ID)).keywords).not.toContain('Rush');
    expect(g.life('p2')).toBe(3);
    expect(dec(g)?.kind).toBe('block');
    passBlock(g);
    endCounter(g);
    // Battle processing proceeded as is: 7000 (no DON!! now) beats the 5000 Leader.
    expectDecision(g, 'trigger', 'p2'); // the damage was dealt
    g.act({ type: 'trigger', activate: false });
    expect(g.life('p2')).toBe(2);
    expectDecision(g, 'main', 'p1');
  });

  it('only the DON!! condition matters: a rested Luffy with 2 DON!! cannot attack but keeps [Rush]', () => {
    const g = mk({
      characters: [{ card: ID, don: 2, rested: true }],
      costArea: { active: 5, rested: 0 },
    });
    expect(rush(g)).toBe(true);
    expect(canAttackLeader(g, g.find('p1', 'characters', ID))).toBe(false);
  });
});
