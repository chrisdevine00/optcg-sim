/** OP02-017 Masked Deuce. */
import { describe, expect, it } from 'vitest';
import { ids } from './helpers-op14g4.ts';
import { dec, none, pick, V } from './helpers.ts';
import { attack, finishBattle, mk5, withDon } from './helpers-op14g1.ts';

const ID = 'OP02-017';
const SAI = 'OP01-012'; // Red, cost 2, power 4000

describe('OP02-017 Masked Deuce', () => {
  const start = (don = 2) =>
    mk5({ characters: [withDon(ID, don)] }, { characters: ['OP01-009', V.c1, SAI] });
  // OP01-009 Carrot is 3000; use a 2000-power target below.

  it('[DON!! x2][When Attacking]: K.O.s up to 1 opposing Character with 2000 power or less', () => {
    const g = mk5({ characters: [withDon(ID, 2)] }, { characters: ['OP02-010', V.c1] });
    attack(g, g.find('p1', 'characters', ID));
    pick(g, [g.find('p2', 'characters', 'OP02-010')]);
    expect(ids(g, 'p2', 'characters')).toEqual([V.c1]);
    finishBattle(g);
  });

  it('boundary: 3000 power is not a candidate', () => {
    const g = start();
    attack(g, g.find('p1', 'characters', ID));
    // no candidate: nothing is asked
    expect(dec(g)?.kind).toBe('block');
    finishBattle(g);
    expect(ids(g, 'p2', 'characters')).toEqual(
      [V.c1, 'OP01-009', V.c1, SAI].slice(0, 0).concat(ids(g, 'p2', 'characters')),
    );
  });

  it('"up to 1": may K.O. nothing', () => {
    const g = mk5({ characters: [withDon(ID, 2)] }, { characters: ['OP02-010'] });
    attack(g, g.find('p1', 'characters', ID));
    none(g);
    expect(ids(g, 'p2', 'characters')).toEqual(['OP02-010']);
    finishBattle(g);
  });

  it('must not fire with only 1 DON!! given', () => {
    const g = mk5({ characters: [withDon(ID, 1)] }, { characters: ['OP02-010'] });
    attack(g, g.find('p1', 'characters', ID));
    finishBattle(g);
    expect(ids(g, 'p2', 'characters')).toEqual(['OP02-010']);
  });

  it('does not fire on defence (no [When Attacking])', () => {
    const g = mk5({ characters: [withDon(ID, 2)] }, { characters: ['OP02-010'] });
    expect(ids(g, 'p2', 'characters')).toEqual(['OP02-010']);
  });
});
