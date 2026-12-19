/** OP04-032 Baby 5. */
import { describe, expect, it } from 'vitest';
import {
  accept,
  at,
  dec,
  decline,
  don,
  expectDecision,
  mk,
  option,
  trash,
} from './helpers-op04g2.ts';

const ID = 'OP04-032';

describe('OP04-032 Baby 5', () => {
  const start = (costArea = { active: 3, rested: 5 }) => mk({ characters: [ID], costArea });

  it('[End of Your Turn] you may trash this Character: sets up to 2 of your DON!! cards as active', () => {
    const g = start();
    g.act({ type: 'endTurn' });
    expectDecision(g, 'optional', 'p1');
    accept(g);
    expect(trash(g, 'p1')).toEqual([ID]);
    expect(expectDecision(g, 'choose', 'p1').options?.map((o) => o.id)).toEqual(['2', '1', '0']);
    option(g, '2');
    expect(don(g, 'p1')).toMatchObject({ active: 5, rested: 3 });
  });

  it('"up to 2": may set only 1', () => {
    const g = start();
    g.act({ type: 'endTurn' });
    accept(g);
    option(g, '1');
    expect(don(g, 'p1')).toMatchObject({ active: 4, rested: 4 });
    expect(trash(g, 'p1')).toEqual([ID]);
  });

  it('may be declined: Baby 5 stays and no DON!! is set', () => {
    const g = start();
    g.act({ type: 'endTurn' });
    decline(g);
    expect(trash(g, 'p1')).toEqual([]);
    expect(g.card(at(g, 'p1', 'characters', ID)).zone).toBe('characters');
    expect(don(g, 'p1')).toMatchObject({ active: 3, rested: 5 });
    expect(dec(g)).toMatchObject({ kind: 'main', player: 'p2' });
  });

  it('with only 1 rested DON!! up to 2 still sets that one', () => {
    const g = start({ active: 8, rested: 1 });
    g.act({ type: 'endTurn' });
    accept(g);
    if (dec(g)?.kind === 'choose') option(g, '1');
    expect(don(g, 'p1')).toMatchObject({ active: 9, rested: 0 });
  });
});
