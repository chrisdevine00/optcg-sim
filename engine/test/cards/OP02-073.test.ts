/** OP02-073 Little Sadi. */
import { describe, expect, it } from 'vitest';
import { don, hand, none, play, V } from './helpers.ts';
import { canPick, choose, mk, RED } from './helpers-op08g2.ts';

const ID = 'OP02-073';
const MINOKOALA = 'OP02-086'; // purple {Impel Down}{Jailer Beast}, cost 4, only [Blocker]
const MINOTAUR = 'OP02-087'; // {Jailer Beast}, cost 4
const IMPEL = 'OP02-088'; // {Impel Down}, not a Jailer Beast

describe('OP02-073 Little Sadi', () => {
  it('[On Play]: plays a {Jailer Beast} Character from the hand for free', () => {
    const g = mk(RED, { hand: [ID, MINOKOALA, IMPEL] });
    play(g, ID);
    expect(canPick(g, g.find('p1', 'hand', MINOKOALA))).toBe(true);
    expect(canPick(g, g.find('p1', 'hand', IMPEL))).toBe(false);
    choose(g, g.find('p1', 'hand', MINOKOALA));
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([ID, MINOKOALA]);
    expect(hand(g, 'p1')).toEqual([IMPEL]);
    expect(don(g, 'p1')).toMatchObject({ active: 7, rested: 3 }); // only Sadi's cost 3 was paid
  });

  it('"up to 1": may play nothing', () => {
    const g = mk(RED, { hand: [ID, MINOKOALA] });
    play(g, ID);
    none(g);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([ID]);
  });

  it('with no {Jailer Beast} in the hand nothing can be chosen', () => {
    const g = mk(RED, { hand: [ID, V.c1, IMPEL] });
    play(g, ID);
    expect(g.zone('p1', 'characters')).toHaveLength(1);
  });

  it('plays only 1 although two are in the hand', () => {
    const g = mk(RED, { hand: [ID, MINOKOALA, MINOTAUR] });
    play(g, ID);
    choose(g, g.find('p1', 'hand', MINOTAUR));
    expect(g.zone('p1', 'characters')).toHaveLength(2);
    expect(hand(g, 'p1')).toEqual([MINOKOALA]);
  });
});
