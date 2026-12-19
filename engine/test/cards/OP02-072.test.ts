/** OP02-072 Zephyr (Leader). */
import { describe, expect, it } from 'vitest';
import { ids } from './helpers-op14g4.ts';
import { accept, decline, don, expectDecision, none, payDon, pick, V } from './helpers.ts';
import { attack, finishBattle, mk } from './helpers-op14g1.ts';
import { canPick } from './helpers-w3s.ts';

const ID = 'OP02-072';
const start = () =>
  mk(
    { leader: ID, costArea: { active: 5, rested: 0 } },
    { characters: [V.c3, V.c4, { card: V.c2, rested: true }] },
  );

describe('OP02-072 Zephyr', () => {
  it('[When Attacking] DON!! -4: K.O.s up to 1 opposing Character with a cost of 3 or less, then +1000 power', () => {
    const g = start();
    attack(g, g.leader('p1'));
    expectDecision(g, 'optional', 'p1');
    accept(g);
    payDon(g);
    pick(g, [g.find('p2', 'characters', V.c3)]);
    expect(ids(g, 'p2', 'characters')).toEqual([V.c4, V.c2]);
    expect(don(g, 'p1')).toMatchObject({ active: 1, deck: 9 });
    expect(g.power(g.leader('p1'))).toBe(6000);
    finishBattle(g);
  });

  it('boundary: cost 3 and a rested cost 2 are candidates, cost 4 is not', () => {
    const g = start();
    attack(g, g.leader('p1'));
    accept(g);
    payDon(g);
    expect(canPick(g, g.find('p2', 'characters', V.c3))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c2))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c4))).toBe(false);
  });

  it('reading: "Then" is not conditional on a K.O.: +1000 even when nothing is K.O.\'d', () => {
    const g = start();
    attack(g, g.leader('p1'));
    accept(g);
    payDon(g);
    none(g);
    expect(ids(g, 'p2', 'characters')).toHaveLength(3);
    expect(g.power(g.leader('p1'))).toBe(6000);
  });

  it('declining the DON!! cost: no K.O. and no +1000', () => {
    const g = start();
    attack(g, g.leader('p1'));
    decline(g);
    expect(ids(g, 'p2', 'characters')).toHaveLength(3);
    expect(g.power(g.leader('p1'))).toBe(5000);
    expect(don(g, 'p1').deck).toBe(5);
  });

  it('with fewer than 4 DON!! on the field the cost cannot be paid', () => {
    const g = mk({ leader: ID, costArea: { active: 3, rested: 0 } }, { characters: [V.c3] });
    attack(g, g.leader('p1'));
    expect(g.legal().some((a) => a.type === 'optional' && a.accept)).toBe(false);
    finishBattle(g);
    expect(ids(g, 'p2', 'characters')).toEqual([V.c3]);
  });
});
