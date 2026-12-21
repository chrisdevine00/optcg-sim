/** P-084 Buggy. */
import { describe, expect, it } from 'vitest';
import {
  expectDecision,
  game,
  hand,
  none,
  pick,
  PLAIN_BLUE,
  PLAIN_PURPLE,
  play,
  V,
} from './helpers.ts';
import { canPick } from './helpers-w3s.ts';
import { canAttack } from './helpers-stg1.ts';

const ID = 'P-084';
const BUGGY_LEADER = 'OP16-041';
const CG5 = 'OP12-055'; // {Cross Guild}, cost 5
const CG6 = 'OP12-049'; // {Cross Guild}, cost 6
const mk = (leader: string, p1: object = {}, p2: object = {}) =>
  game(
    { leader, characters: [ID, V.c2, V.c3, V.c4, V.c5], ...p1 },
    { leader: PLAIN_BLUE, characters: [V.c3, V.c4, V.c2], ...p2 },
  );
const att = (g: ReturnType<typeof mk>, who: 'p1' | 'p2', card: string) =>
  canAttack(g, g.find(who, 'characters', card), g.leader(who === 'p1' ? 'p2' : 'p1'), who);

describe('P-084 Buggy', () => {
  it('this Character cannot attack', () => {
    const g = mk(PLAIN_PURPLE);
    expect(att(g, 'p1', ID)).toBe(false);
    expect(att(g, 'p1', V.c2)).toBe(true);
  });

  it('with a [Buggy] Leader all Characters with a cost of 3 or 4 cannot attack (both players)', () => {
    const g = mk(BUGGY_LEADER);
    expect(att(g, 'p1', V.c3)).toBe(false);
    expect(att(g, 'p1', V.c4)).toBe(false);
    expect(att(g, 'p1', V.c2)).toBe(true); // cost 2
    expect(att(g, 'p1', V.c5)).toBe(true); // cost 5
    // The opponent's, on their turn.
    const h = mk(BUGGY_LEADER, {}, {});
    h.act({ type: 'endTurn' });
    expect(att(h, 'p2', V.c3)).toBe(false);
    expect(att(h, 'p2', V.c4)).toBe(false);
    expect(att(h, 'p2', V.c2)).toBe(true);
  });

  it('with any other Leader the cost 3 and 4 Characters can attack', () => {
    const g = mk(PLAIN_PURPLE);
    expect(att(g, 'p1', V.c3)).toBe(true);
    expect(att(g, 'p1', V.c4)).toBe(true);
  });

  it('[On Play] plays up to 1 {Cross Guild} Character with a cost of 6 or less from hand', () => {
    const g = game(
      {
        leader: PLAIN_PURPLE,
        hand: [ID, CG5, CG6, 'OP09-046', V.c1],
        costArea: { active: 10, rested: 0 },
      },
      { leader: PLAIN_BLUE },
    );
    play(g, ID);
    expect(canPick(g, g.find('p1', 'hand', CG5))).toBe(true);
    expect(canPick(g, g.find('p1', 'hand', CG6))).toBe(true);
    expect(canPick(g, g.find('p1', 'hand', 'OP09-046'))).toBe(false); // cost 7
    expect(canPick(g, g.find('p1', 'hand', V.c1))).toBe(false);
    pick(g, [g.find('p1', 'hand', CG6)]);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([ID, CG6]);
    expectDecision(g, 'main', 'p1');
  });

  it('"up to 1": may play none', () => {
    const g = game(
      { leader: PLAIN_PURPLE, hand: [ID, CG5], costArea: { active: 7, rested: 0 } },
      { leader: PLAIN_BLUE },
    );
    play(g, ID);
    none(g);
    expect(hand(g, 'p1')).toEqual([CG5]);
  });
});
