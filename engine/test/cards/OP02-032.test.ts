/** OP02-032 Shishilian. */
import { describe, expect, it } from 'vitest';
import { accept, decline, don, none, payDon, play, V } from './helpers.ts';
import { canPick, choose, kind, M1, mk, RED, rested } from './helpers-op08g2.ts';

const ID = 'OP02-032';
const MK = 'OP12-032'; // {Minks}, cost 6
const MINK5 = 'OP02-029'; // Carrot, {Minks}, cost 5

describe('OP02-032 Shishilian', () => {
  it('[On Play] rest 2 DON!!: set up to 1 of your {Minks} Characters with a cost of 5 or less as active', () => {
    const g = mk(RED, {
      hand: [ID],
      characters: [rested(M1), rested(MINK5), rested(MK), rested(V.c1)],
    });
    play(g, ID);
    accept(g);
    payDon(g);
    expect(canPick(g, g.find('p1', 'characters', M1))).toBe(true);
    expect(canPick(g, g.find('p1', 'characters', MINK5))).toBe(true); // cost 5 is allowed
    expect(canPick(g, g.find('p1', 'characters', MK))).toBe(false); // cost 6
    expect(canPick(g, g.find('p1', 'characters', V.c1))).toBe(false); // not {Minks}
    choose(g, g.find('p1', 'characters', MINK5));
    expect(g.card(g.find('p1', 'characters', MINK5)).rested).toBe(false);
    expect(g.card(g.find('p1', 'characters', M1)).rested).toBe(true);
    expect(don(g, 'p1')).toMatchObject({ active: 6, rested: 4 });
  });

  it('Shishilian itself can be the one set (it is a {Minks} Character with cost 2)', () => {
    const g = mk(RED, { hand: [ID] });
    play(g, ID);
    accept(g);
    payDon(g);
    expect(canPick(g, g.find('p1', 'characters', ID))).toBe(true);
  });

  it('"up to 1": may set nobody (the 2 DON!! of the cost stay rested)', () => {
    const g = mk(RED, { hand: [ID], characters: [rested(M1)] });
    play(g, ID);
    accept(g);
    payDon(g);
    none(g);
    expect(g.card(g.find('p1', 'characters', M1)).rested).toBe(true);
    expect(don(g, 'p1')).toMatchObject({ active: 6, rested: 4 });
  });

  it('declining the optional cost does nothing', () => {
    const g = mk(RED, { hand: [ID], characters: [rested(M1)] });
    play(g, ID);
    decline(g);
    expect(g.card(g.find('p1', 'characters', M1)).rested).toBe(true);
    expect(don(g, 'p1')).toMatchObject({ active: 8, rested: 2 });
    expect(kind(g)).toBe('main');
  });
});
