/** OP03-066 Paulie. */
import { describe, expect, it } from 'vitest';
import {
  accept,
  addMost,
  decline,
  dec,
  don,
  expectDecision,
  none,
  option,
  payDon,
  pick,
  play,
  V,
} from './helpers.ts';
import { canPick, ca, mk } from './helpers-op03g3.ts';

const ID = 'OP03-066';
/** Cost 5 to play, then (2) for the effect: 7 DON!! is the least that pays for both. */
const start = (active = 7, theirs: string[] = [V.c4]) =>
  mk({ hand: [ID], costArea: ca(active) }, { characters: theirs });

describe('OP03-066 Paulie', () => {
  it('[On Play] (2): adds 1 DON!! as active; with 8 or more DON!! on your field, K.O. up to 1 Character with a cost of 4 or less', () => {
    const g = start();
    play(g, ID);
    accept(g);
    payDon(g);
    addMost(g);
    expectDecision(g, 'choose', 'p1');
    expect(don(g, 'p1')).toMatchObject({ active: 1, rested: 7 }); // 7 -5 -2 rested, +1 active
    pick(g, [g.find('p2', 'characters', V.c4)]);
    expect(g.zone('p2', 'characters')).toHaveLength(0);
    expect(g.zone('p2', 'trash').map((c) => c.card)).toEqual([V.c4]);
  });

  it('QA-OP03 Q28: with 7 DON!! on the field the added DON!! makes 8, so the K.O. is available', () => {
    const g = start(7);
    play(g, ID);
    accept(g);
    payDon(g);
    addMost(g);
    // 7 before, 8 now: the K.O. prompt is open
    expectDecision(g, 'choose', 'p1');
    expect(canPick(g, g.find('p2', 'characters', V.c4))).toBe(true);
  });

  it('a cost-5 Character is not a target', () => {
    const g = start(7, [V.c5, V.c4]);
    play(g, ID);
    accept(g);
    payDon(g);
    addMost(g);
    expect(canPick(g, g.find('p2', 'characters', V.c5))).toBe(false);
    expect(canPick(g, g.find('p2', 'characters', V.c4))).toBe(true);
  });

  it('adding no DON!! ("up to 1") leaves 7 on the field: no K.O.', () => {
    const g = start();
    play(g, ID);
    accept(g);
    payDon(g);
    option(g, '0');
    expect(g.zone('p2', 'characters')).toHaveLength(1);
    expectDecision(g, 'main', 'p1');
  });

  it('"up to 1": the K.O. may be declined', () => {
    const g = start();
    play(g, ID);
    accept(g);
    payDon(g);
    addMost(g);
    none(g);
    expect(g.zone('p2', 'characters')).toHaveLength(1);
  });

  it('declining the (2) cost does nothing', () => {
    const g = start();
    play(g, ID);
    decline(g);
    expect(g.zone('p2', 'characters')).toHaveLength(1);
    expect(don(g, 'p1').deck).toBe(3);
    expect(dec(g)?.kind).toBe('main');
  });
});
