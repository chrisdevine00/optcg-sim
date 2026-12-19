/** OP05-069 Trafalgar Law. */
import { describe, expect, it } from 'vitest';
import {
  attackLeader,
  ca,
  canPick,
  dec,
  game,
  hand,
  pick,
  PLAIN_BLUE,
  V,
} from './helpers-op05g3.ts';

const ID = 'OP05-069';
const HEART = 'OP05-071'; // Bepo, {Heart Pirates}
const deck = [V.c1, V.c2, HEART, V.c3, V.c4, V.c5];
const start = (mine: number, theirs: number) =>
  game(
    { leader: 'ST01-001', characters: [ID], costArea: ca(mine), deck },
    { leader: PLAIN_BLUE, costArea: ca(theirs) },
  );

describe('OP05-069 Trafalgar Law', () => {
  it('[When Attacking] if the opponent has more DON!!: looks at 5 and adds a {Heart Pirates} card', () => {
    const g = start(3, 4);
    attackLeader(g, g.find('p1', 'characters', ID));
    expect(canPick(g, g.find('p1', 'deck', V.c1))).toBe(false);
    pick(g, [g.find('p1', 'deck', HEART)]);
    expect(hand(g, 'p1')).toEqual([HEART]);
    expect(g.zone('p1', 'deck')).toHaveLength(5);
  });
  it('equal DON!! counts: nothing happens', () => {
    const g = start(4, 4);
    attackLeader(g, g.find('p1', 'characters', ID));
    expect(dec(g)?.kind).toBe('block');
    expect(hand(g, 'p1')).toEqual([]);
  });
  it('the opponent having fewer DON!! than you: nothing happens', () => {
    const g = start(5, 2);
    attackLeader(g, g.find('p1', 'characters', ID));
    expect(dec(g)?.kind).toBe('block');
  });
  it("DON!! given to the opponent's cards count toward their total (reading R6)", () => {
    const g = game(
      { leader: 'ST01-001', characters: [ID], costArea: ca(3), deck },
      { leader: PLAIN_BLUE, characters: [{ card: V.c1, don: 2 }], costArea: ca(2) },
    );
    attackLeader(g, g.find('p1', 'characters', ID));
    expect(dec(g)?.kind).toBe('choose');
  });
  it('"up to 1": may take nothing', () => {
    const g = start(3, 4);
    attackLeader(g, g.find('p1', 'characters', ID));
    g.act({ type: 'done' });
    expect(hand(g, 'p1')).toEqual([]);
  });
});
