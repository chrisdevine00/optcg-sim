/** OP01-034 Inuarashi. */
import { describe, expect, it } from 'vitest';
import { dec, don, expectDecision, setMost } from './helpers.ts';
import { attackLeader, mk } from './helpers-op01g2.ts';

const ID = 'OP01-034';
const start = (given: number, rested = 3) =>
  mk({ characters: [{ card: ID, don: given }], costArea: { active: 3, rested } });
const atk = (g: ReturnType<typeof start>) => attackLeader(g, g.find('p1', 'characters', ID));

describe('OP01-034 Inuarashi', () => {
  it('[DON!! x2][When Attacking]: sets up to 1 of your DON!! cards as active', () => {
    const g = start(2);
    atk(g);
    expectDecision(g, 'choose', 'p1');
    setMost(g);
    expect(don(g, 'p1')).toMatchObject({ active: 4, rested: 2 });
  });

  it('"up to 1": may set none', () => {
    const g = start(2);
    atk(g);
    const d = expectDecision(g, 'choose', 'p1');
    g.act({ type: 'pick', choice: { option: d.options![d.options!.length - 1]!.id } });
    expect(don(g, 'p1')).toMatchObject({ active: 3, rested: 3 });
  });

  it('with 3 DON!! given it still works (x2 means 2 or more)', () => {
    const g = start(3);
    atk(g);
    setMost(g);
    expect(don(g, 'p1').active).toBe(4);
  });

  it('with only 1 DON!! given nothing happens', () => {
    const g = start(1);
    atk(g);
    expect(dec(g)?.kind).toBe('block');
    expect(don(g, 'p1')).toMatchObject({ active: 3, rested: 3 });
  });

  it('with no rested DON!! card there is nothing to set (no prompt)', () => {
    const g = start(2, 0);
    atk(g);
    expect(dec(g)?.kind).toBe('block');
  });
});
