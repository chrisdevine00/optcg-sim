/** OP08-031 Miyagi. */
import { describe, expect, it } from 'vitest';
import { none, play, V } from './helpers.ts';
import { canPick, choose, kind, M1, M3, mk, RED, rested } from './helpers-op08g2.ts';

const ID = 'OP08-031';
const MK = 'OP12-032'; // {Minks}, cost 6

describe('OP08-031 Miyagi', () => {
  it('[On Play]: set up to 1 of your {Minks} Characters with cost 2 or less as active', () => {
    const g = mk(RED, {
      hand: [ID],
      characters: [rested(M1), rested(M3), rested(MK), rested(V.c1)],
    });
    play(g, ID);
    expect(canPick(g, g.find('p1', 'characters', M3))).toBe(false); // cost 3
    expect(canPick(g, g.find('p1', 'characters', MK))).toBe(false); // cost 6
    expect(canPick(g, g.find('p1', 'characters', V.c1))).toBe(false); // not {Minks}
    expect(canPick(g, g.find('p1', 'characters', ID))).toBe(false); // Miyagi is cost 3
    choose(g, g.find('p1', 'characters', M1));
    expect(g.card(g.find('p1', 'characters', M1)).rested).toBe(false);
    expect(g.card(g.find('p1', 'characters', M3)).rested).toBe(true);
  });

  it('"up to 1": may choose nobody', () => {
    const g = mk(RED, { hand: [ID], characters: [rested(M1)] });
    play(g, ID);
    none(g);
    expect(g.card(g.find('p1', 'characters', M1)).rested).toBe(true);
  });

  it('nothing is asked when no {Minks} Character with cost 2 or less is on the field', () => {
    const g = mk(RED, { hand: [ID], characters: [rested(V.c1)] });
    play(g, ID);
    expect(kind(g)).toBe('main');
  });
});
