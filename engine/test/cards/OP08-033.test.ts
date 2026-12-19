/** OP08-033 Roddy. */
import { describe, expect, it } from 'vitest';
import { none, play, V } from './helpers.ts';
import { canPick, choose, kind, mk, MINKS_L, RED, rested } from './helpers-op08g2.ts';

const ID = 'OP08-033';
const p2 = (rest: number) => ({
  costArea: { active: 0, rested: rest },
  characters: [rested(V.c2), rested(V.c3), V.c1],
});
const board = (leader: string, rest: number) => mk(leader, { hand: [ID] }, p2(rest));

describe('OP08-033 Roddy', () => {
  it('[On Play] with a {Minks} Leader and 7 or more opposing rested cards: K.O. a rested Character with cost 2 or less', () => {
    const g = board(MINKS_L, 7);
    play(g, ID);
    expect(canPick(g, g.find('p2', 'characters', V.c3))).toBe(false); // cost 3
    expect(canPick(g, g.find('p2', 'characters', V.c1))).toBe(false); // active
    choose(g, g.find('p2', 'characters', V.c2));
    expect(g.zone('p2', 'characters').map((c) => c.card)).toEqual([V.c3, V.c1]);
    expect(g.zone('p2', 'trash').map((c) => c.card)).toEqual([V.c2]);
  });

  it('"up to 1": may K.O. nobody', () => {
    const g = board(MINKS_L, 7);
    play(g, ID);
    none(g);
    expect(g.zone('p2', 'characters')).toHaveLength(3);
  });

  it('not with only 6 rested cards', () => {
    const g = board(MINKS_L, 4); // 4 DON!! + 2 rested Characters = 6
    play(g, ID);
    expect(kind(g)).toBe('main');
    expect(g.zone('p2', 'characters')).toHaveLength(3);
  });

  it('not without a {Minks} Leader', () => {
    const g = board(RED, 7);
    play(g, ID);
    expect(kind(g)).toBe('main');
    expect(g.zone('p2', 'characters')).toHaveLength(3);
  });
});
