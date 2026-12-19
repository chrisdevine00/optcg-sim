/**
 * OP04-028 Diamante (Green Character, cost 5, 6000, Counter +1000, <Slash>, {Donquixote Pirates}).
 * "[Blocker] [DON!! x1] [End of Your Turn] If you have 2 or more active DON!! cards, set this
 * Character as active."
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  at,
  attack,
  blockers,
  DPL,
  settleEndPhase,
  isRested,
  orderFirst,
  p2AttacksLeader,
  pos,
  S,
} from './helpers-op04-ind-g2.ts';
import { decision } from '../helpers.ts';
import { blockWith } from './helpers-op04-ind-g2.ts';

const D = 'OP04-028';

/** Rested Diamante with `don1` DON!! attached; the cost area has `active` active and the rest rested. */
function eot(active: number, don1 = 1, extra: object = {}) {
  const rest = 10 - active - don1;
  return pos(
    {
      characters: [
        { card: D, rested: true, don: don1 },
        ...((extra as { chars?: string[] }).chars ?? []),
      ],
      costArea: { active, rested: rest },
    },
    {},
  );
}

describe('OP04-028 Diamante', () => {
  it('[Blocker]: can block an attack on the Leader and then rests', () => {
    const g = pos({ characters: [D] }, { characters: [S.c3] }, 'p2');
    p2AttacksLeader(g, S.c3);
    expect(blockers(g)).toEqual([at(g, 'p1', 'characters', D)]);
    blockWith(g, at(g, 'p1', 'characters', D));
    expect(isRested(g, at(g, 'p1', 'characters', D))).toBe(true);
    expect(g.zone('p1', 'life')).toHaveLength(3);
  });

  it('1 DON!! attached and 2 active DON!!: set active at the end of the turn (boundary 2)', () => {
    const g = eot(2);
    act(g, { type: 'endTurn' });
    expect(isRested(g, at(g, 'p1', 'characters', D))).toBe(false);
  });

  it('1 DON!! attached and 5 active DON!!: set active', () => {
    const g = eot(5);
    act(g, { type: 'endTurn' });
    expect(isRested(g, at(g, 'p1', 'characters', D))).toBe(false);
  });

  it('only 1 active DON!!: stays rested', () => {
    const g = eot(1);
    act(g, { type: 'endTurn' });
    expect(isRested(g, at(g, 'p1', 'characters', D))).toBe(true);
  });

  it('0 active DON!!: stays rested', () => {
    const g = eot(0);
    act(g, { type: 'endTurn' });
    expect(isRested(g, at(g, 'p1', 'characters', D))).toBe(true);
  });

  it('no DON!! attached (even with 10 active): stays rested', () => {
    const g = pos({ characters: [{ card: D, rested: true }] }, {});
    act(g, { type: 'endTurn' });
    expect(isRested(g, at(g, 'p1', 'characters', D))).toBe(true);
  });

  it('the attached DON!! is not an active DON!!: 1 active + 1 attached is not enough', () => {
    const g = eot(1, 1);
    expect(g.card(at(g, 'p1', 'characters', D)).don).toBe(1);
    act(g, { type: 'endTurn' });
    expect(isRested(g, at(g, 'p1', 'characters', D))).toBe(true);
  });

  it('Q&A: DON!! set active by another [End of Your Turn] (OP04-029 Dellinger) counts when it resolves first', () => {
    // 1 active + Dellinger's 1 = 2 active, so Diamante, resolved second, is set active.
    const g = pos(
      {
        characters: [{ card: D, rested: true, don: 1 }, 'OP04-029'],
        costArea: { active: 1, rested: 8 },
      },
      {},
    );
    act(g, { type: 'endTurn' });
    expect(decision(g)?.kind).toBe('order');
    orderFirst(g, 'Dellinger');
    settleEndPhase(g);
    expect(isRested(g, at(g, 'p1', 'characters', D))).toBe(false);
  });

  it('with Diamante resolved before Dellinger the count is still 1 and it stays rested', () => {
    const g = pos(
      {
        characters: [{ card: D, rested: true, don: 1 }, 'OP04-029'],
        costArea: { active: 1, rested: 8 },
      },
      {},
    );
    act(g, { type: 'endTurn' });
    orderFirst(g, 'Diamante');
    settleEndPhase(g);
    expect(isRested(g, at(g, 'p1', 'characters', D))).toBe(true);
  });
});
void DPL;
void attack;
