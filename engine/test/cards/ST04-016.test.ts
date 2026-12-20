/** ST04-016 Blast Breath. QA-ST01-04 Q64 (ledger number; see the scripting doc). */
import { describe, expect, it } from 'vitest';
import { accept, decline, don, p2Attacks, payDon, pick } from './helpers-st0109g3.ts';
import { passBlock } from './helpers.ts';

const ID = 'ST04-016';
const counterState = (active = 3) => {
  const g = p2Attacks({ hand: [ID], costArea: { active, rested: 0 } });
  passBlock(g);
  return g;
};
const useCounter = (g: ReturnType<typeof counterState>) =>
  g.act({ type: 'activate', card: g.find('p1', 'hand', ID), ability: 'counter' });

describe('ST04-016 Blast Breath', () => {
  it('[Counter] DON!! -1: your Leader gains +4000 power during this battle', () => {
    const g = counterState();
    const base = g.power(g.leader('p1'));
    useCounter(g);
    accept(g);
    payDon(g);
    pick(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(base! + 4000);
    expect(don(g, 'p1').deck).toBe(8);
  });

  it('may target a Character instead', () => {
    const g = p2Attacks({
      hand: [ID],
      characters: ['OP01-103'],
      costArea: { active: 3, rested: 0 },
    });
    passBlock(g);
    useCounter(g);
    accept(g);
    payDon(g);
    pick(g, [g.find('p1', 'characters', 'OP01-103')]);
    expect(g.power(g.find('p1', 'characters', 'OP01-103'))).toBe(10000);
  });

  it('Q64: activated without paying the DON!! -1 nothing happens (the Event is spent)', () => {
    const g = counterState();
    const base = g.power(g.leader('p1'));
    useCounter(g);
    decline(g);
    expect(g.power(g.leader('p1'))).toBe(base);
    expect(don(g, 'p1').deck).toBe(7);
    expect(g.zone('p1', 'trash').map((c) => c.card)).toEqual([ID]);
  });

  it('the +4000 ends with the battle', () => {
    const g = counterState();
    const base = g.power(g.leader('p1'));
    useCounter(g);
    accept(g);
    payDon(g);
    pick(g, [g.leader('p1')]);
    g.act({ type: 'endCounter' });
    while (g.state && g.legal().some((a) => a.type === 'trigger'))
      g.act({ type: 'trigger', activate: false });
    expect(g.power(g.leader('p1'))).toBe(base);
  });
});
