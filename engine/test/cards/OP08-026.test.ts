/** OP08-026 Giovanni. */
import { describe, expect, it } from 'vitest';
import { V } from './helpers.ts';
import {
  attackLeader,
  canPick,
  choose,
  finishBattle,
  kind,
  mk,
  RED,
  rested,
} from './helpers-op08g2.ts';

const ID = 'OP08-026';
const board = (don: number) =>
  mk(
    RED,
    { characters: [{ card: ID, don }], costArea: { active: 5, rested: 0 } },
    { characters: [rested(V.c1), rested(V.c2), V.c1] },
  );

describe('OP08-026 Giovanni', () => {
  it('[DON!! x1][When Attacking]: an opposing rested Character with cost 1 or less skips its next Refresh Phase', () => {
    const g = board(1);
    attackLeader(g, g.find('p1', 'characters', ID));
    expect(canPick(g, g.find('p2', 'characters', V.c2))).toBe(false); // cost 2
    const target = g.find('p2', 'characters', V.c1, 0);
    expect(g.card(target).rested).toBe(true);
    choose(g, target);
    finishBattle(g);
    g.act({ type: 'endTurn' });
    expect(g.card(target).rested).toBe(true);
    expect(g.card(g.find('p2', 'characters', V.c2)).rested).toBe(false);
  });

  it('an active cost-1 Character is not a candidate', () => {
    const g = board(1);
    attackLeader(g, g.find('p1', 'characters', ID));
    expect(canPick(g, g.find('p2', 'characters', V.c1, 1))).toBe(false);
  });

  it('must not fire without a DON!! given', () => {
    const g = board(0);
    attackLeader(g, g.find('p1', 'characters', ID));
    expect(kind(g)).toBe('block');
  });

  it('only the next Refresh Phase', () => {
    const g = board(1);
    attackLeader(g, g.find('p1', 'characters', ID));
    const target = g.find('p2', 'characters', V.c1, 0);
    choose(g, target);
    finishBattle(g);
    for (let i = 0; i < 3; i++) g.act({ type: 'endTurn' });
    expect(g.card(target).rested).toBe(false);
  });
});
