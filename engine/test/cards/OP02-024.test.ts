/** OP02-024 Moby Dick. */
import { describe, expect, it } from 'vitest';
import { BLUE, play, V } from './helpers.ts';
import { mk, RED, trigStep, WB3 } from './helpers-op08g2.ts';

const ID = 'OP02-024';
const NEWGATE_L = 'OP02-001'; // [Edward.Newgate] Leader, 6000
const NEWGATE_C = 'OP12-002'; // [Edward.Newgate] Character, {Whitebeard Pirates}, vanilla, 6000
const NEWGATE_ROCKS = 'OP17-040'; // [Edward.Newgate] Character, {Rocks Pirates}, 8000
const lives = (n: number) => Array.from({ length: n }, () => BLUE);
const stage = (life: number, characters: string[] = [WB3], leader = NEWGATE_L) =>
  mk(leader, { stage: ID, characters, life: lives(life) });

describe('OP02-024 Moby Dick', () => {
  it('[Your Turn] with 1 Life: [Edward.Newgate] Leader and {Whitebeard Pirates} Characters gain +2000 (Q16)', () => {
    const g = stage(1, [WB3, V.c1]);
    expect(g.power(g.leader('p1'))).toBe(8000);
    expect(g.power(g.find('p1', 'characters', WB3))).toBe(7000);
    expect(g.power(g.find('p1', 'characters', V.c1))).toBe(3000); // not {Whitebeard Pirates}
  });

  it('boundary: with 2 Life nothing is given; with 0 Life it is', () => {
    const two = stage(2);
    expect(two.power(two.find('p1', 'characters', WB3))).toBe(5000);
    expect(two.power(two.leader('p1'))).toBe(6000);
    const zero = stage(0);
    expect(zero.power(zero.find('p1', 'characters', WB3))).toBe(7000);
  });

  it('a Character [Edward.Newgate] with the type gains +2000 once, not +4000 (Q17)', () => {
    const g = stage(1, [NEWGATE_C]);
    expect(g.power(g.find('p1', 'characters', NEWGATE_C))).toBe(8000);
  });

  it('a Character [Edward.Newgate] without the type also gains it; a non-Newgate Leader does not', () => {
    const g = stage(1, [NEWGATE_ROCKS], RED);
    expect(g.power(g.find('p1', 'characters', NEWGATE_ROCKS))).toBe(10000);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it("it does not apply on the opponent's turn", () => {
    const g = mk(
      NEWGATE_L,
      { stage: ID, characters: [WB3], life: lives(1) },
      {},
      { turn: 4, activePlayer: 'p2' },
    );
    expect(g.power(g.find('p1', 'characters', WB3))).toBe(5000);
  });

  it('[Trigger]: plays this card', () => {
    const g = trigStep(ID, {}, [], NEWGATE_L);
    g.act({ type: 'trigger', activate: true });
    expect(g.zone('p1', 'stage').map((c) => c.card)).toEqual([ID]);
  });

  it('can be played from the hand', () => {
    const g = mk(NEWGATE_L, { hand: [ID], characters: [WB3], life: lives(1) });
    play(g, ID);
    expect(g.power(g.find('p1', 'characters', WB3))).toBe(7000);
  });
});
