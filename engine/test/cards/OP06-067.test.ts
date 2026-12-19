/** OP06-067 Vinsmoke Yonji (cost 4, [Blocker]). */
import { describe, expect, it } from 'vitest';
import { plant, dn, mk } from './helpers-op06g3.ts';

const ID = 'OP06-067';
const start = (mine: number, theirs: number) =>
  mk({ characters: [ID], costArea: dn(mine) }, { costArea: dn(theirs) });
const yonji = (g: ReturnType<typeof start>) => g.find('p1', 'characters', ID);

describe('OP06-067 Vinsmoke Yonji', () => {
  it('has [Blocker]', () => {
    const g = start(5, 5);
    expect(g.card(yonji(g)).keywords).toContain('Blocker');
  });

  it('with fewer DON!! than the opponent it gains +1000 power', () => {
    const g = start(4, 5);
    expect(g.power(yonji(g))).toBe(6000);
  });

  it('equal DON!! counts qualify', () => {
    const g = start(5, 5);
    expect(g.power(yonji(g))).toBe(6000);
  });

  it('with more DON!! than the opponent it has its printed 5000', () => {
    const g = start(6, 5);
    expect(g.power(yonji(g))).toBe(5000);
  });

  it('is read live: gaining DON!! past the opponent drops the bonus; given DON!! count too', () => {
    const g = start(5, 5);
    plant(g, 'p1', { addDon: [{ n: 1, state: 'active' }] });
    expect(g.power(yonji(g))).toBe(5000);
  });
});
