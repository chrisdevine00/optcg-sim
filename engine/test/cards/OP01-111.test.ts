/** OP01-111 Black Maria. */
import { describe, expect, it } from 'vitest';
import {
  accept,
  decline,
  don,
  expectDecision,
  passBlock,
  endCounter,
  payDon,
  V,
} from './helpers.ts';
import { dn, mk } from './helpers-op06g3.ts';

const ID = 'OP01-111';
const start = () =>
  mk(
    { characters: [ID], costArea: dn(5) },
    { characters: [V.c7] },
    { turn: 4, activePlayer: 'p2' },
  );
const attackAndBlock = (g: ReturnType<typeof start>) => {
  g.act({ type: 'attack', attacker: g.find('p2', 'characters', V.c7), target: g.leader('p1') });
  g.act({ type: 'block', blocker: g.find('p1', 'characters', ID) });
};

describe('OP01-111 Black Maria', () => {
  it('has [Blocker]', () => {
    const g = start();
    expect(g.card(g.find('p1', 'characters', ID)).keywords).toContain('Blocker');
  });

  it('[On Block] DON!! -1: gains +1000 power during this turn', () => {
    const g = start();
    attackAndBlock(g);
    accept(g);
    payDon(g);
    expect(g.power(g.find('p1', 'characters', ID))).toBe(6000);
    expect(don(g, 'p1').deck).toBe(6);
  });

  it("the +1000 decides the battle: 6000 survives a 5000 attacker, 5000 would be K.O.'d", () => {
    const run = (pay: boolean) => {
      const g = mk(
        { characters: [ID], costArea: dn(5) },
        { characters: [V.c3] },
        { turn: 4, activePlayer: 'p2' },
      );
      g.act({ type: 'attack', attacker: g.find('p2', 'characters', V.c3), target: g.leader('p1') });
      g.act({ type: 'block', blocker: g.find('p1', 'characters', ID) });
      if (pay) {
        accept(g);
        payDon(g);
      } else decline(g);
      endCounter(g);
      return g.zone('p1', 'characters').some((c) => c.card === ID);
    };
    expect(run(true)).toBe(true);
    expect(run(false)).toBe(false);
  });

  it('the cost may be declined: no bonus, no DON!! returned', () => {
    const g = start();
    attackAndBlock(g);
    decline(g);
    expect(g.power(g.find('p1', 'characters', ID))).toBe(5000);
    expect(don(g, 'p1').deck).toBe(5);
    expectDecision(g, 'counter', 'p1');
  });

  it('it does not trigger when another Character blocks, or when nobody blocks', () => {
    const g = mk(
      { characters: [ID, V.c1], costArea: dn(5) },
      { characters: [V.c7] },
      { turn: 4, activePlayer: 'p2' },
    );
    g.act({ type: 'attack', attacker: g.find('p2', 'characters', V.c7), target: g.leader('p1') });
    passBlock(g);
    expectDecision(g, 'counter', 'p1');
    expect(g.power(g.find('p1', 'characters', ID))).toBe(5000);
  });
});
