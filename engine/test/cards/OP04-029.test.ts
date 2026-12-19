/** OP04-029 Dellinger. */
import { describe, expect, it } from 'vitest';
import { dec, don, expectDecision, mk, option } from './helpers-op04g2.ts';

const ID = 'OP04-029';

describe('OP04-029 Dellinger', () => {
  const start = (costArea = { active: 5, rested: 3 }) => mk({ characters: [ID], costArea });

  it('[End of Your Turn]: sets 1 of your rested DON!! cards as active', () => {
    const g = start();
    g.act({ type: 'endTurn' });
    expect(expectDecision(g, 'choose', 'p1').max).toBe(1);
    option(g, '1');
    expect(don(g, 'p1')).toMatchObject({ active: 6, rested: 2 });
  });

  it('"up to 1": may set none', () => {
    const g = start();
    g.act({ type: 'endTurn' });
    option(g, '0');
    expect(don(g, 'p1')).toMatchObject({ active: 5, rested: 3 });
    expect(dec(g)).toMatchObject({ kind: 'main', player: 'p2' });
  });

  it('with no rested DON!! nothing is asked', () => {
    const g = start({ active: 8, rested: 0 });
    g.act({ type: 'endTurn' });
    expect(dec(g)).toMatchObject({ kind: 'main', player: 'p2' });
    expect(don(g, 'p1')).toMatchObject({ active: 8, rested: 0 });
  });

  it('only 1 is set even with many rested', () => {
    const g = start({ active: 0, rested: 8 });
    g.act({ type: 'endTurn' });
    option(g, '1');
    expect(don(g, 'p1')).toMatchObject({ active: 1, rested: 7 });
  });

  it('works while Dellinger is rested', () => {
    const g = mk({ characters: [{ card: ID, rested: true }], costArea: { active: 5, rested: 3 } });
    g.act({ type: 'endTurn' });
    option(g, '1');
    expect(don(g, 'p1')).toMatchObject({ active: 6, rested: 2 });
  });
});
