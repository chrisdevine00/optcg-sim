/** OP05-071 Bepo. */
import { describe, expect, it } from 'vitest';
import { attackLeader, ca, dec, game, pick, PLAIN_BLUE, V } from './helpers-op05g3.ts';

const ID = 'OP05-071';
const start = (mine: number, theirs: number) =>
  game(
    { leader: 'ST01-001', characters: [ID], costArea: ca(mine) },
    { leader: PLAIN_BLUE, characters: [V.c4], costArea: ca(theirs) },
  );

describe('OP05-071 Bepo', () => {
  it('[When Attacking] if the opponent has more DON!!: -2000 power to up to 1 opponent Character this turn', () => {
    const g = start(2, 3);
    attackLeader(g, g.find('p1', 'characters', ID));
    pick(g, [g.find('p2', 'characters', V.c4)]);
    expect(g.power(g.find('p2', 'characters', V.c4))).toBe(4000);
  });
  it('equal DON!!: nothing', () => {
    const g = start(3, 3);
    attackLeader(g, g.find('p1', 'characters', ID));
    expect(dec(g)?.kind).toBe('block');
    expect(g.power(g.find('p2', 'characters', V.c4))).toBe(6000);
  });
  it('fewer DON!! on their side: nothing', () => {
    const g = start(4, 1);
    attackLeader(g, g.find('p1', 'characters', ID));
    expect(dec(g)?.kind).toBe('block');
  });
  it('"up to 1": may choose nobody', () => {
    const g = start(2, 3);
    attackLeader(g, g.find('p1', 'characters', ID));
    g.act({ type: 'done' });
    expect(g.power(g.find('p2', 'characters', V.c4))).toBe(6000);
  });
});
