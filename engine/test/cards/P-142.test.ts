/** P-142 Merry Go (Stage). */
import { describe, expect, it } from 'vitest';
import { accept, decline, dec, expectDecision, V } from './helpers.ts';
import { finishBattle } from './helpers-w4sb.ts';
import { boost } from './helpers-op15g1.ts';
import { koBy, mk } from './helpers-prestg2.ts';

const ID = 'P-142';
const SHC6 = 'OP02-043'; // {Straw Hat Crew}, 6000
const SHC9 = 'OP09-067'; // {Straw Hat Crew}, 9000
const start = (chars: string[]) =>
  mk({ stage: ID, characters: chars }, {}, { turn: 4, activePlayer: 'p2' });
const names = (g: ReturnType<typeof mk>, z: 'characters' | 'trash' | 'stage') =>
  g.zone('p1', z).map((c) => c.card);

describe('P-142 Merry Go', () => {
  it("instead of a {Straw Hat Crew} Character with 8000 base power or less being K.O.'d, trashes this Stage", () => {
    const g = start([SHC6]);
    koBy(g, 'p1', SHC6, 'p2');
    expectDecision(g, 'optional', 'p1');
    accept(g);
    expect(names(g, 'characters')).toEqual([SHC6]);
    expect(names(g, 'stage')).toEqual([]);
    expect(names(g, 'trash')).toEqual([ID]);
  });

  it('"you may": declining lets the Character be K.O.\'d and keeps the Stage', () => {
    const g = start([SHC6]);
    koBy(g, 'p1', SHC6, 'p2');
    decline(g);
    expect(names(g, 'characters')).toEqual([]);
    expect(names(g, 'stage')).toEqual([ID]);
  });

  it('covers a K.O. in battle as well as by an effect', () => {
    const g = mk(
      { stage: ID, characters: [{ card: SHC6, rested: true }] },
      { characters: [V.c7] },
      { turn: 4, activePlayer: 'p2' },
    );
    g.act({
      type: 'attack',
      attacker: g.find('p2', 'characters', V.c7),
      target: g.find('p1', 'characters', SHC6),
    });
    if (dec(g)?.kind === 'block') g.act({ type: 'block', blocker: null });
    if (dec(g)?.kind === 'counter') g.act({ type: 'endCounter' });
    expectDecision(g, 'optional', 'p1');
    accept(g);
    expect(names(g, 'characters')).toEqual([SHC6]);
    expect(names(g, 'trash')).toEqual([ID]);
    finishBattle(g);
  });

  it('base power counts: a Character of 6000 base boosted above 8000 is still covered', () => {
    const g = start([SHC6]);
    boost(g, g.find('p1', 'characters', SHC6), 4000, 4);
    koBy(g, 'p1', SHC6, 'p2');
    expectDecision(g, 'optional', 'p1');
  });

  it('a Character with a base power over 8000 is not covered', () => {
    const g = start([SHC9]);
    koBy(g, 'p1', SHC9, 'p2');
    expect(dec(g)?.kind).not.toBe('optional');
    expect(names(g, 'characters')).toEqual([]);
  });

  it('a Character that is not {Straw Hat Crew} is not covered', () => {
    const g = start([V.c3]);
    koBy(g, 'p1', V.c3, 'p2');
    expect(dec(g)?.kind).not.toBe('optional');
    expect(names(g, 'characters')).toEqual([]);
  });
});
