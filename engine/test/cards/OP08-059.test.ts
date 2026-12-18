/** OP08-059 Alber. */
import { describe, expect, it } from 'vitest';
import { dec, decline, hand, none, pick, trash } from './helpers.ts';
import { activate, canPick } from './helpers-w3s.ts';
import { AKP_LEADER, idsOf, mk, PLAIN_BLUE, V } from './helpers-op08g3.ts';

const ID = 'OP08-059';
const KING = 'OP08-060'; // [King], cost 7
const start = (p1: object = {}) =>
  mk({ characters: [ID], hand: [KING, V.c3], leader: AKP_LEADER, ...p1 });

describe('OP08-059 Alber', () => {
  it('[Activate: Main] trash this Character: with 10 DON!! and an {Animal Kingdom Pirates} Leader, plays [King] from your hand', () => {
    const g = start();
    activate(g, g.find('p1', 'characters', ID), 'activate');
    expect(canPick(g, g.find('p1', 'hand', KING))).toBe(true);
    expect(canPick(g, g.find('p1', 'hand', V.c3))).toBe(false);
    pick(g, [g.find('p1', 'hand', KING)]);
    if (dec(g)?.kind === 'optional') decline(g); // [King]'s own [On Play] DON!! −1
    expect(idsOf(g, 'p1', 'characters')).toEqual([KING]);
    expect(trash(g, 'p1')).toEqual([ID]);
    expect(hand(g, 'p1')).toEqual([V.c3]);
  });

  it('"up to 1": may play nothing (Alber is still trashed)', () => {
    const g = start();
    activate(g, g.find('p1', 'characters', ID), 'activate');
    none(g);
    expect(idsOf(g, 'p1', 'characters')).toEqual([]);
    expect(trash(g, 'p1')).toEqual([ID]);
    expect(hand(g, 'p1')).toContain(KING);
  });

  it('with 9 DON!! the cost is paid and nothing is played', () => {
    const g = start({ costArea: { active: 9, rested: 0 } });
    activate(g, g.find('p1', 'characters', ID), 'activate');
    expect(dec(g)?.kind).toBe('main');
    expect(trash(g, 'p1')).toEqual([ID]);
    expect(hand(g, 'p1')).toContain(KING);
    expect(idsOf(g, 'p1', 'characters')).toEqual([]);
  });

  it('given DON!! count toward the 10 (the field, not only the cost area)', () => {
    const g = start({
      characters: [{ card: ID, don: 2 }],
      costArea: { active: 8, rested: 0 },
    });
    activate(g, g.find('p1', 'characters', ID), 'activate');
    expect(canPick(g, g.find('p1', 'hand', KING))).toBe(true);
  });

  it('without an {Animal Kingdom Pirates} Leader nothing is played', () => {
    const g = start({ leader: PLAIN_BLUE });
    activate(g, g.find('p1', 'characters', ID), 'activate');
    expect(dec(g)?.kind).toBe('main');
    expect(idsOf(g, 'p1', 'characters')).toEqual([]);
    expect(trash(g, 'p1')).toEqual([ID]);
  });
});
