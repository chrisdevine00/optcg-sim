/** OP04-102 Kin'emon: [Activate: Main] [Once Per Turn] (1) add 1 Life card to your hand: set this Character as active. */
import { describe, expect, it } from 'vitest';
import { hand, option, V } from './helpers.ts';
import { activate, offeredAb, mk, rested } from './helpers-a09g1.ts';
import { payDon } from './helpers.ts';

const ID = 'OP04-102';
const start = (p1: object = {}) =>
  mk({ characters: [rested(ID)], life: [V.c2, V.c1], costArea: { active: 3, rested: 0 }, ...p1 });
const act = (g: ReturnType<typeof start>) => {
  activate(g, g.find('p1', 'characters', ID), 'activate');
  payDon(g);
  option(g, 'top');
};

describe("OP04-102 Kin'emon", () => {
  it('rests 1 DON!!, adds the top Life card to the hand and sets itself active', () => {
    const g = start();
    act(g);
    expect(g.card(g.find('p1', 'characters', ID)).rested).toBe(false);
    expect(hand(g, 'p1')).toEqual([V.c2]);
    expect(g.life('p1')).toBe(1);
  });

  it('the Life card goes to the hand with no [Trigger]; the bottom may be taken instead', () => {
    const g = start();
    activate(g, g.find('p1', 'characters', ID), 'activate');
    payDon(g);
    option(g, 'bottom');
    expect(hand(g, 'p1')).toEqual([V.c1]);
  });

  it('[Once Per Turn]: not offered again after it was used', () => {
    const g = start();
    act(g);
    expect(offeredAb(g, g.find('p1', 'characters', ID), 'activate')).toBe(false);
  });

  it('not offered with no Life cards or with no active DON!!', () => {
    expect(
      offeredAb(start({ life: [] }), start({ life: [] }).find('p1', 'characters', ID), 'activate'),
    ).toBe(false);
    const g = start({ costArea: { active: 0, rested: 3 } });
    expect(offeredAb(g, g.find('p1', 'characters', ID), 'activate')).toBe(false);
  });
});
