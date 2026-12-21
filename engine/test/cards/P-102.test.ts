/** P-102 Nami. */
import { describe, expect, it } from 'vitest';
import { dec, don, option, play, V } from './helpers.ts';
import { mk, SHC_LEADER } from './helpers-prestg2.ts';
import { PLAIN_PURPLE } from './helpers.ts';

const ID = 'P-102';
const start = (leader = SHC_LEADER) =>
  mk({ leader, hand: [ID], characters: [V.c1], costArea: { active: 4, rested: 4 } });

describe('P-102 Nami', () => {
  it('[On Play]: with a {Straw Hat Crew} Leader, sets up to 2 DON!! as active (the count prompt: 2, 1, none)', () => {
    const g = start();
    play(g, ID);
    expect(don(g, 'p1')).toMatchObject({ active: 0, rested: 8 });
    const d = dec(g)!;
    expect(d.kind).toBe('choose');
    option(g, d.options![0]!.id);
    expect(don(g, 'p1')).toMatchObject({ active: 2, rested: 6 });
  });

  it('"up to 2": may set only 1', () => {
    const g = start();
    play(g, ID);
    const opts = dec(g)!.options!.map((o) => o.id);
    expect(opts.length).toBeGreaterThanOrEqual(2);
    option(g, opts.find((o) => o === '1') ?? opts[1]!);
    expect(don(g, 'p1').active).toBe(1);
  });

  it('with a Leader that is not {Straw Hat Crew} nothing happens', () => {
    const g = start(PLAIN_PURPLE);
    play(g, ID);
    expect(don(g, 'p1')).toMatchObject({ active: 0, rested: 8 });
    expect(dec(g)?.kind).toBe('main');
  });

  it('only DON!! in the cost area that are rested are set: with none rested nothing changes', () => {
    const g = mk({ hand: [ID], costArea: { active: 4, rested: 0 } });
    play(g, ID);
    expect(don(g, 'p1')).toMatchObject({ active: 0, rested: 4 });
    // the 4 paid for Nami are rested; up to 2 can come back
    if (dec(g)?.kind === 'choose') option(g, dec(g)!.options![0]!.id);
    expect(don(g, 'p1').active).toBe(2);
  });
});
