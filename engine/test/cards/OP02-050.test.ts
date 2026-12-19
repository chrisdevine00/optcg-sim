/** OP02-050 Inazuma. */
import { describe, expect, it } from 'vitest';
import { BLUE, expectDecision, V } from './helpers.ts';
import { counterStep, mk, RED } from './helpers-op08g2.ts';

const ID = 'OP02-050';
const hand = (n: number) => Array.from({ length: n }, () => V.c1);

describe('OP02-050 Inazuma', () => {
  it('has [Blocker]', () => {
    const g = mk(RED, { characters: [ID] });
    expect(g.card(g.find('p1', 'characters', ID)).keywords).toContain('Blocker');
  });

  it('with 1 or less cards in your hand it gains +2000 power (boundary at 1)', () => {
    const g1 = mk(RED, { characters: [ID], hand: hand(1) });
    expect(g1.power(g1.find('p1', 'characters', ID))).toBe(7000);
    const g0 = mk(RED, { characters: [ID], hand: [] });
    expect(g0.power(g0.find('p1', 'characters', ID))).toBe(7000);
  });

  it('with 2 or more cards in your hand it has its printed 5000 power', () => {
    const g = mk(RED, { characters: [ID], hand: hand(2) });
    expect(g.power(g.find('p1', 'characters', ID))).toBe(5000);
  });

  it('a Counter played from the hand during a battle brings the hand to 1 and the +2000 applies at once (Q34)', () => {
    const g = counterStep({ characters: [ID], hand: [BLUE, V.c1] }, [], RED);
    // p2's 7000 Character attacks the Leader; use the Counter on Inazuma, not a target of the attack.
    expectDecision(g, 'counter', 'p1');
    const inazuma = g.find('p1', 'characters', ID);
    expect(g.power(inazuma)).toBe(5000);
    g.act({ type: 'counter', card: g.find('p1', 'hand', BLUE), target: g.leader('p1') });
    expect(g.power(inazuma)).toBe(7000); // 1 card left in hand
  });
});
