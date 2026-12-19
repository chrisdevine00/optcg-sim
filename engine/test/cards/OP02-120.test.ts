/** OP02-120 Uta. */
import { describe, expect, it } from 'vitest';
import { accept, decline, don, payDon, play } from './helpers.ts';
import { mk, RED, V } from './helpers-op02g5.ts';

const ID = 'OP02-120';
const use = (g: ReturnType<typeof mk>) => {
  accept(g);
  payDon(g);
};
const start = () => {
  const g = mk(RED, { hand: [ID, V.c2], characters: [V.c3] });
  play(g, ID);
  return g;
};

describe('OP02-120 Uta', () => {
  it('[On Play] DON!! -2: your Leader and all your Characters gain +1000 power', () => {
    const g = start();
    use(g);
    expect(don(g, 'p1').active + don(g, 'p1').rested).toBe(8);
    expect(g.power(g.leader('p1'))).toBe(6000);
    expect(g.power(g.find('p1', 'characters', V.c3))).toBe(6000);
    expect(g.power(g.find('p1', 'characters', ID))).toBe(9000);
  });

  it('the opponent Leader and Characters get nothing', () => {
    const g = mk(RED, { hand: [ID] }, { characters: [V.c3] });
    play(g, ID);
    use(g);
    expect(g.power(g.leader('p2'))).toBe(5000);
    expect(g.power(g.find('p2', 'characters', V.c3))).toBe(5000);
  });

  it('it lasts until the start of your next turn', () => {
    const g = start();
    use(g);
    g.act({ type: 'endTurn' });
    expect(g.power(g.leader('p1'))).toBe(6000);
    g.act({ type: 'endTurn' });
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('Q80: a Character played after the effect does not gain the +1000', () => {
    const g = start();
    accept(g);
    // return the 2 rested DON!! so that 2 stay active for the next Character
    g.act({ type: 'pick', choice: { from: 'costRested' } });
    g.act({ type: 'pick', choice: { from: 'costRested' } });
    expect(g.power(g.leader('p1'))).toBe(6000);
    play(g, V.c2);
    expect(g.power(g.find('p1', 'characters', V.c2))).toBe(4000);
    expect(g.power(g.find('p1', 'characters', V.c3))).toBe(6000);
  });

  it('the DON!! -2 may be declined: nothing is returned and nobody gains power', () => {
    const g = start();
    decline(g);
    expect(don(g, 'p1').active + don(g, 'p1').rested).toBe(10);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });
});
