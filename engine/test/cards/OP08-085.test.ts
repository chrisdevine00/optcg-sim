/** OP08-085 Jinbe. */
import { describe, expect, it } from 'vitest';
import { dec, expectDecision, none, pick, V } from './helpers.ts';
import { canPick } from './helpers-w3s.ts';
import { attack, finishBattle } from './helpers-op14g1.ts';
import type { PlayerSpec } from '@optcg/engine';
import { C8, idsOf, mk } from './helpers-op08g3.ts';

const ID = 'OP08-085';
const start = (p1chars: PlayerSpec['characters'] = [C8], don = 1) =>
  mk(
    {
      characters: [{ card: ID, don }, ...(p1chars ?? [])],
      costArea: { active: 4, rested: 0 },
    },
    { characters: [V.c4, V.c5, V.c3] },
  );

describe('OP08-085 Jinbe', () => {
  it('[DON!! x1] [When Attacking] with a Character of cost 8 or more, K.O.s up to 1 opponent Character with cost 4 or less', () => {
    const g = start();
    attack(g, g.find('p1', 'characters', ID));
    expectDecision(g, 'choose', 'p1');
    expect(canPick(g, g.find('p2', 'characters', V.c4))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c3))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c5))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c4)]);
    expect(idsOf(g, 'p2', 'characters')).toEqual([V.c5, V.c3]);
    finishBattle(g);
  });

  it('"up to 1": may K.O. nothing', () => {
    const g = start();
    attack(g, g.find('p1', 'characters', ID));
    none(g);
    expect(idsOf(g, 'p2', 'characters')).toHaveLength(3);
    finishBattle(g);
  });

  it('a Character with cost 7 is not enough: nothing happens', () => {
    const g = start([V.c7]);
    attack(g, g.find('p1', 'characters', ID));
    expect(dec(g)?.kind).not.toBe('choose');
    expect(idsOf(g, 'p2', 'characters')).toHaveLength(3);
    finishBattle(g);
  });

  it('Jinbe himself (cost 5) does not count, and the cost-8 Character may be rested', () => {
    const g = start([{ card: C8, rested: true }]);
    attack(g, g.find('p1', 'characters', ID));
    expectDecision(g, 'choose', 'p1');
    none(g);
    finishBattle(g);
    const h = start([]);
    attack(h, h.find('p1', 'characters', ID));
    expect(dec(h)?.kind).not.toBe('choose');
    finishBattle(h);
  });

  it('without a DON!! given to Jinbe the attack triggers nothing', () => {
    const g = start([C8], 0);
    attack(g, g.find('p1', 'characters', ID));
    expect(dec(g)?.kind).not.toBe('choose');
    expect(idsOf(g, 'p2', 'characters')).toHaveLength(3);
    finishBattle(g);
  });
});
