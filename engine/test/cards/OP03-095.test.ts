/** OP03-095 Soap Sheep (Event, cost 1). */
import { describe, expect, it } from 'vitest';
import { expectDecision, hand, none, pick, play } from './helpers.ts';
import { canPick, damageGame, mk, V } from './helpers-op03g4.ts';

const ID = 'OP03-095';
const start = () => mk({ hand: [ID] }, { characters: [V.c5, V.c6, V.c4] });
const cost = (g: ReturnType<typeof start>, card: string) =>
  g.card(g.find('p2', 'characters', card)).cost;

describe('OP03-095 Soap Sheep: [Main]', () => {
  it('gives up to 2 opponent Characters -2 cost this turn', () => {
    const g = start();
    play(g, ID);
    pick(g, [g.find('p2', 'characters', V.c5), g.find('p2', 'characters', V.c6)]);
    expect(cost(g, V.c5)).toBe(3);
    expect(cost(g, V.c6)).toBe(4);
    expect(cost(g, V.c4)).toBe(4);
  });

  it('QA-OP03 Q39: two different Characters; one Character cannot be given -4 cost', () => {
    const g = start();
    play(g, ID);
    const first = g.find('p2', 'characters', V.c5);
    g.act({ type: 'pick', choice: first });
    expect(canPick(g, first)).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c6)]);
    expect(cost(g, V.c5)).toBe(3);
  });

  it('"up to 2": 1 or none is fine', () => {
    const g = start();
    play(g, ID);
    pick(g, [g.find('p2', 'characters', V.c5)]);
    expect(cost(g, V.c5)).toBe(3);
    expect(cost(g, V.c6)).toBe(6);
    const h = start();
    play(h, ID);
    none(h);
    expect(cost(h, V.c5)).toBe(5);
  });

  it('the cost reduction lasts only this turn', () => {
    const g = start();
    play(g, ID);
    pick(g, [g.find('p2', 'characters', V.c5), g.find('p2', 'characters', V.c6)]);
    g.act({ type: 'endTurn' });
    expect(cost(g, V.c5)).toBe(5);
    expect(cost(g, V.c6)).toBe(6);
  });
});

describe('OP03-095 Soap Sheep: [Trigger]', () => {
  it('your opponent trashes 1 card from their hand (they choose which)', () => {
    const g = damageGame(ID, { leader: 'ST03-001' }, { hand: [V.c1, V.c2, V.c3] });
    g.act({ type: 'trigger', activate: true });
    expectDecision(g, 'choose', 'p2');
    pick(g, [g.find('p2', 'hand', V.c2)]);
    expect(hand(g, 'p2')).toHaveLength(2);
    expect(g.zone('p2', 'trash').map((c) => c.card)).toEqual([V.c2]);
  });

  it('with an empty hand the opponent trashes nothing', () => {
    const g = damageGame(ID, { leader: 'ST03-001' }, {});
    g.act({ type: 'trigger', activate: true });
    expect(g.zone('p2', 'trash')).toHaveLength(0);
  });
});
