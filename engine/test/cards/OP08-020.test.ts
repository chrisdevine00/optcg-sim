/** OP08-020 Drum Kingdom. */
import { describe, expect, it } from 'vitest';
import { V } from './helpers.ts';
import { mk, RED } from './helpers-op08g2.ts';

const ID = 'OP08-020';
const DK = 'OP08-009'; // {Drum Kingdom}, 5000

describe('OP08-020 Drum Kingdom', () => {
  const board = () => {
    const g = mk(RED, { characters: [DK, V.c3] }, {});
    return g;
  };
  it("[Opponent's Turn]: your {Drum Kingdom} Characters gain +1000 power", () => {
    const g = mk(RED, { stage: ID, characters: [DK, V.c3] });
    expect(g.power(g.find('p1', 'characters', DK))).toBe(5000); // my turn: nothing
    g.act({ type: 'endTurn' });
    expect(g.power(g.find('p1', 'characters', DK))).toBe(6000);
    expect(g.power(g.find('p1', 'characters', V.c3))).toBe(5000); // other types are untouched
    expect(g.power(g.leader('p1'))).toBe(5000);
    g.act({ type: 'endTurn' });
    expect(g.power(g.find('p1', 'characters', DK))).toBe(5000);
  });

  it('without the Stage there is no bonus', () => {
    const g = board();
    g.act({ type: 'endTurn' });
    expect(g.power(g.find('p1', 'characters', DK))).toBe(5000);
  });

  it('two Stages cannot coexist, so the bonus is +1000, and it covers a Character played later', () => {
    const g = mk(RED, { stage: ID, hand: [DK] });
    g.act({ type: 'playCard', card: g.find('p1', 'hand', DK) });
    g.act({ type: 'endTurn' });
    expect(g.power(g.find('p1', 'characters', DK))).toBe(6000);
  });
});
