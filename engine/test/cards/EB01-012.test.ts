/** EB01-012 Cavendish. */
import { describe, expect, it } from 'vitest';
import { dec, don, option, play, PLAIN_BLUE, V } from './helpers.ts';
import { attackLeader, CAVENDISH_OLD, mk } from './helpers-eb01g1.ts';

const ID = 'EB01-012';

describe('EB01-012 Cavendish', () => {
  const played = (p1: object = {}) => {
    const g = mk({ hand: [ID], costArea: { active: 5, rested: 3 }, ...p1 });
    play(g, ID);
    return g;
  };

  it('[On Play]: with a {Supernovas} Leader and no other [Cavendish], sets up to 2 DON!! as active', () => {
    const g = played();
    expect(don(g, 'p1')).toMatchObject({ active: 0, rested: 8 });
    option(g, '2');
    expect(don(g, 'p1')).toMatchObject({ active: 2, rested: 6 });
  });

  it('"up to 2": a count of 1 or 0 is allowed', () => {
    const g = played();
    option(g, '1');
    expect(don(g, 'p1')).toMatchObject({ active: 1, rested: 7 });
  });

  it('QA-EB01 EB01-012: an [OP01-008 Cavendish] on the field counts as another [Cavendish]: nothing is set', () => {
    const g = played({ characters: [CAVENDISH_OLD] });
    expect(dec(g)?.kind).toBe('main');
    expect(don(g, 'p1')).toMatchObject({ active: 0, rested: 8 });
  });

  it('a Leader that is not {Supernovas} sets nothing', () => {
    const g = played({ leader: PLAIN_BLUE });
    expect(dec(g)?.kind).toBe('main');
    expect(don(g, 'p1')).toMatchObject({ active: 0, rested: 8 });
  });

  it('[When Attacking]: same condition and effect', () => {
    const g = mk({ characters: [ID, V.c1], costArea: { active: 2, rested: 4 } });
    attackLeader(g, g.find('p1', 'characters', ID));
    option(g, '2');
    expect(don(g, 'p1')).toMatchObject({ active: 4, rested: 2 });
  });

  it('[When Attacking] with another [Cavendish] on the field: nothing is set', () => {
    const g = mk({ characters: [ID, CAVENDISH_OLD], costArea: { active: 2, rested: 4 } });
    attackLeader(g, g.find('p1', 'characters', ID));
    expect(don(g, 'p1')).toMatchObject({ active: 2, rested: 4 });
  });
});
