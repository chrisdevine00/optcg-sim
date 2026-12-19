/** OP08-042 Edward Weevil. */
import { describe, expect, it } from 'vitest';
import { hand, none, V } from './helpers.ts';
import {
  attackLeader,
  canPick,
  choose,
  finishBattle,
  kind,
  M1,
  mk,
  RED,
} from './helpers-op08g2.ts';

const ID = 'OP08-042';
const board = (don: number) =>
  mk(
    RED,
    { characters: [{ card: ID, don }, M1], costArea: { active: 5, rested: 0 } },
    { characters: [V.c3, V.c4] },
  );

describe('OP08-042 Edward Weevil', () => {
  it("[DON!! x1][When Attacking]: return up to 1 Character with cost 3 or less to its owner's hand", () => {
    const g = board(1);
    attackLeader(g, g.find('p1', 'characters', ID));
    expect(canPick(g, g.find('p2', 'characters', V.c4))).toBe(false); // cost 4
    expect(canPick(g, g.leader('p2'))).toBe(false);
    choose(g, g.find('p2', 'characters', V.c3));
    expect(hand(g, 'p2')).toEqual([V.c3]);
    finishBattle(g);
    expect(g.zone('p2', 'characters').map((c) => c.card)).toEqual([V.c4]);
  });

  it('a Character of yours can be chosen too (the owner is not limited)', () => {
    const g = board(1);
    attackLeader(g, g.find('p1', 'characters', ID));
    choose(g, g.find('p1', 'characters', M1));
    expect(hand(g, 'p1')).toEqual([M1]);
  });

  it('"up to 1": may return nobody', () => {
    const g = board(1);
    attackLeader(g, g.find('p1', 'characters', ID));
    none(g);
    expect(g.zone('p2', 'characters')).toHaveLength(2);
  });

  it('must not fire without a DON!! given', () => {
    const g = board(0);
    attackLeader(g, g.find('p1', 'characters', ID));
    expect(kind(g)).toBe('block');
    expect(hand(g, 'p2')).toEqual([]);
  });
});
