/** OP01-060 Donquixote Doflamingo (Leader). */
import { describe, expect, it } from 'vitest';
import { accept, decline, dec, don, expectDecision, passBlock, endCounter, V } from './helpers.ts';
import { mk } from './helpers-a09g1.ts';

const ID = 'OP01-060';
const SWL4 = 'OP02-054'; // {The Seven Warlords of the Sea} Character, cost 4
const SWL6 = 'OP02-055'; // cost 6
const SWL3 = 'ST03-002'; // cost 3
const start = (top: string[], leaderDon = 2) => {
  const g = mk({
    leader: { card: ID, don: leaderDon },
    deck: [...top, V.c1, V.c1],
    costArea: { active: 8, rested: 0 },
  });
  g.act({ type: 'attack', attacker: g.leader('p1'), target: g.leader('p2') });
  return g;
};

describe('OP01-060 Donquixote Doflamingo', () => {
  it('[DON!! x2] [When Attacking] (1): reveals the top card and may play a Seven Warlords Character of cost 4 or less rested', () => {
    const g = start([SWL4]);
    accept(g); // pay the cost
    expect(don(g, 'p1').rested).toBe(1);
    accept(g); // play it
    const c = g.find('p1', 'characters', SWL4);
    expect(g.card(c).rested).toBe(true);
    expect(g.zone('p1', 'deck')).toHaveLength(2);
  });

  it('the play may be declined: QA-OP01 Q43, the card stays on top of the deck', () => {
    const g = start([SWL3]);
    accept(g);
    decline(g);
    expect(g.zone('p1', 'characters')).toHaveLength(0);
    expect(g.zone('p1', 'deck')[0]!.card).toBe(SWL3);
  });

  it('a card that does not match (cost 6) is revealed and stays on top, nothing is offered', () => {
    const g = start([SWL6]);
    accept(g);
    expect(g.zone('p1', 'characters')).toHaveLength(0);
    expect(g.zone('p1', 'deck')[0]!.card).toBe(SWL6);
    expect(g.events.some((e) => e.type === 'CardRevealed')).toBe(true);
    expect(dec(g)?.kind).toBe('block');
  });

  it('with fewer than 2 DON!! given the ability does not trigger', () => {
    const g = start([SWL4], 1);
    expect(dec(g)?.kind).toBe('block');
    expect(don(g, 'p1').rested).toBe(0);
    expect(g.zone('p1', 'characters')).toHaveLength(0);
  });

  it('the cost may be declined: nothing is revealed and no DON!! is rested', () => {
    const g = start([SWL4]);
    decline(g);
    expect(don(g, 'p1').rested).toBe(0);
    expect(g.zone('p1', 'characters')).toHaveLength(0);
    expectDecision(g, 'block', 'p2');
    passBlock(g);
    endCounter(g);
  });
});
