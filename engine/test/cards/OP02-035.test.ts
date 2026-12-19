/** OP02-035 Trafalgar Law. */
import { describe, expect, it } from 'vitest';
import { don, hand, none, V } from './helpers.ts';
import { activate, canPick, choose, kind, mk, offeredAb, RED } from './helpers-op08g2.ts';

const ID = 'OP02-035';
const board = (handCards: string[], costArea = { active: 10, rested: 0 }) =>
  mk(RED, { characters: [ID], hand: handCards, costArea });

describe('OP02-035 Law', () => {
  it('[Activate: Main] rest 1 DON!! and return this Character to the hand: plays a Character with a cost of 3 from the hand (Q31)', () => {
    const g = board([V.c3, V.c2, V.c4]);
    activate(g, g.find('p1', 'characters', ID), 'activate');
    expect(canPick(g, g.find('p1', 'hand', V.c3))).toBe(true);
    expect(canPick(g, g.find('p1', 'hand', V.c2))).toBe(false); // exactly 3
    expect(canPick(g, g.find('p1', 'hand', V.c4))).toBe(false);
    choose(g, g.find('p1', 'hand', V.c3));
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([V.c3]);
    expect(hand(g, 'p1').sort()).toEqual([ID, V.c2, V.c4].sort());
    expect(don(g, 'p1')).toMatchObject({ active: 9, rested: 1 });
  });

  it('the return is paid even with no cost-3 Character in the hand', () => {
    const g = board([V.c2]);
    activate(g, g.find('p1', 'characters', ID), 'activate');
    expect(g.zone('p1', 'characters')).toEqual([]);
    expect(hand(g, 'p1').sort()).toEqual([ID, V.c2].sort());
  });

  it('"up to 1": may play nothing (Law is still returned)', () => {
    const g = board([V.c3]);
    activate(g, g.find('p1', 'characters', ID), 'activate');
    none(g);
    expect(g.zone('p1', 'characters')).toEqual([]);
    expect(hand(g, 'p1').sort()).toEqual([ID, V.c3].sort());
  });

  it('is not offered with no active DON!!', () => {
    const g = board([V.c3], { active: 0, rested: 5 });
    expect(offeredAb(g, g.find('p1', 'characters', ID), 'activate')).toBe(false);
  });

  it('the returned Law is in the hand when the play is chosen but is not a candidate (cost 2)', () => {
    const g = board([V.c3]);
    activate(g, g.find('p1', 'characters', ID), 'activate');
    expect(canPick(g, g.find('p1', 'hand', ID))).toBe(false);
    choose(g, g.find('p1', 'hand', V.c3));
    expect(kind(g)).toBe('main');
    expect(hand(g, 'p1')).toEqual([ID]);
  });
});
