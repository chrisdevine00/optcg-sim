/** OP08-064 Charlotte Cracker. */
import { describe, expect, it } from 'vitest';
import { dec, don, hand, none, payDon, pick, V } from './helpers.ts';
import { activate, canPick, offeredAb } from './helpers-w3s.ts';
import { idsOf, mk } from './helpers-op08g3.ts';

const ID = 'OP08-064';
const BW = 'OP08-072'; // [Biscuit Warrior], cost 5
const start = (h: string[] = [BW, V.c3]) =>
  mk({ characters: [ID], hand: h, costArea: { active: 4, rested: 0 } });

describe('OP08-064 Charlotte Cracker', () => {
  it('[Activate: Main] [Once Per Turn] DON!! −1: plays up to 1 [Biscuit Warrior] from your hand', () => {
    const g = start();
    activate(g, g.find('p1', 'characters', ID), 'activate');
    payDon(g);
    expect(canPick(g, g.find('p1', 'hand', BW))).toBe(true);
    expect(canPick(g, g.find('p1', 'hand', V.c3))).toBe(false);
    pick(g, [g.find('p1', 'hand', BW)]);
    expect(idsOf(g, 'p1', 'characters')).toEqual([ID, BW]);
    expect(hand(g, 'p1')).toEqual([V.c3]);
    expect(don(g, 'p1')).toMatchObject({ active: 3, deck: 7 });
  });

  it('plays it for free: no DON!! are rested for its cost 5', () => {
    const g = start();
    activate(g, g.find('p1', 'characters', ID), 'activate');
    payDon(g);
    pick(g, [g.find('p1', 'hand', BW)]);
    expect(don(g, 'p1').rested).toBe(0);
  });

  it('"up to 1": may play nothing (the DON!! is still returned)', () => {
    const g = start();
    activate(g, g.find('p1', 'characters', ID), 'activate');
    payDon(g);
    none(g);
    expect(idsOf(g, 'p1', 'characters')).toEqual([ID]);
    expect(don(g, 'p1').deck).toBe(7);
  });

  it('with no [Biscuit Warrior] in hand there is nobody to pick', () => {
    const g = start([V.c3]);
    activate(g, g.find('p1', 'characters', ID), 'activate');
    payDon(g);
    expect(canPick(g, g.find('p1', 'hand', V.c3))).toBe(false);
  });

  it('once per turn: after one use it is no longer offered', () => {
    const g = start([BW, BW]);
    const id = g.find('p1', 'characters', ID);
    activate(g, id, 'activate');
    payDon(g);
    pick(g, [g.find('p1', 'hand', BW)]);
    expect(dec(g)?.kind).toBe('main');
    expect(offeredAb(g, id, 'activate')).toBe(false);
  });

  it('is not offered without a DON!! to return', () => {
    const g = mk({ characters: [ID], hand: [BW], costArea: { active: 0, rested: 0 }, donDeck: 10 });
    expect(offeredAb(g, g.find('p1', 'characters', ID), 'activate')).toBe(false);
  });
});
