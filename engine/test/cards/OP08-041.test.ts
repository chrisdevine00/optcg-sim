/** OP08-041 Aphelandra. */
import { describe, expect, it } from 'vitest';
import { hand, none, V } from './helpers.ts';
import {
  activate,
  canPick,
  choose,
  kind,
  KUJA_L,
  mk,
  offeredAb,
  RED,
  rested,
} from './helpers-op08g2.ts';

const ID = 'OP08-041';
const AB = 'activate';
const board = (leader: string, ap: object | string = ID) =>
  mk(
    leader,
    { characters: [ap as string] },
    { characters: [V.c1, V.c2], deck: [V.c4, V.c5, V.c6] },
  );

describe('OP08-041 Aphelandra', () => {
  it("[Activate: Main] return this to your hand: with a {Kuja Pirates} Leader, place up to 1 opposing Character with cost 1 or less at the bottom of its owner's deck", () => {
    const g = board(KUJA_L);
    activate(g, g.find('p1', 'characters', ID), AB);
    expect(hand(g, 'p1')).toEqual([ID]);
    expect(g.zone('p1', 'characters')).toHaveLength(0);
    expect(canPick(g, g.find('p2', 'characters', V.c2))).toBe(false); // cost 2
    choose(g, g.find('p2', 'characters', V.c1));
    expect(g.zone('p2', 'characters').map((c) => c.card)).toEqual([V.c2]);
    expect(g.zone('p2', 'deck').at(-1)!.card).toBe(V.c1);
  });

  it('with another Leader the Character is returned and nothing else happens', () => {
    const g = board(RED);
    expect(offeredAb(g, g.find('p1', 'characters', ID), AB)).toBe(true);
    activate(g, g.find('p1', 'characters', ID), AB);
    expect(hand(g, 'p1')).toEqual([ID]);
    expect(kind(g)).toBe('main');
    expect(g.zone('p2', 'characters')).toHaveLength(2);
  });

  it('"up to 1": may place nobody (the cost stays paid)', () => {
    const g = board(KUJA_L);
    activate(g, g.find('p1', 'characters', ID), AB);
    none(g);
    expect(hand(g, 'p1')).toEqual([ID]);
    expect(g.zone('p2', 'characters')).toHaveLength(2);
  });

  it('a rested Aphelandra can still be returned (no rest in the cost)', () => {
    const g = board(KUJA_L, rested(ID));
    expect(offeredAb(g, g.find('p1', 'characters', ID), AB)).toBe(true);
  });
});
