/** OP08-061 Charlotte Oven. */
import { describe, expect, it } from 'vitest';
import { accept, dec, decline, don, expectDecision, none, payDon, pick, V } from './helpers.ts';
import { canPick } from './helpers-w3s.ts';
import { attack, finishBattle } from './helpers-op14g1.ts';
import { idsOf, mk } from './helpers-op08g3.ts';

const ID = 'OP08-061';
const start = () =>
  mk(
    { characters: [ID], costArea: { active: 4, rested: 0 } },
    { characters: [V.c3, V.c4, { card: V.c2, rested: true }] },
  );

describe('OP08-061 Charlotte Oven', () => {
  it("[When Attacking] DON!! −1: K.O.s up to 1 of your opponent's Characters with a cost of 3 or less", () => {
    const g = start();
    attack(g, g.find('p1', 'characters', ID));
    expectDecision(g, 'optional', 'p1');
    accept(g);
    payDon(g);
    pick(g, [g.find('p2', 'characters', V.c3)]);
    expect(idsOf(g, 'p2', 'characters')).toEqual([V.c4, V.c2]);
    expect(don(g, 'p1')).toMatchObject({ active: 3, deck: 7 });
    finishBattle(g);
  });

  it('boundary: cost 3 and a rested cost 2 are candidates, cost 4 is not', () => {
    const g = start();
    attack(g, g.find('p1', 'characters', ID));
    accept(g);
    payDon(g);
    expect(canPick(g, g.find('p2', 'characters', V.c3))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c2))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c4))).toBe(false);
  });

  it('"up to 1": may K.O. nothing (the DON!! is still returned)', () => {
    const g = start();
    attack(g, g.find('p1', 'characters', ID));
    accept(g);
    payDon(g);
    none(g);
    expect(idsOf(g, 'p2', 'characters')).toHaveLength(3);
    expect(don(g, 'p1').deck).toBe(7);
  });

  it('"You may": declining returns no DON!! and K.O.s nothing', () => {
    const g = start();
    attack(g, g.find('p1', 'characters', ID));
    decline(g);
    expect(idsOf(g, 'p2', 'characters')).toHaveLength(3);
    expect(don(g, 'p1').deck).toBe(6);
  });

  it('does not fire when it does not attack (no [On Play] or other timing)', () => {
    const g = start();
    expect(dec(g)?.kind).toBe('main');
    expect(idsOf(g, 'p2', 'characters')).toHaveLength(3);
  });
});
