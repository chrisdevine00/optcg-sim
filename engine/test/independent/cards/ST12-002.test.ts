/**
 * ST12-002 Kuina (Green Character, cost 3, 2000, Counter +1000, {Frost Moon Village}).
 * "[Activate:Main] You may rest this Character: Rest up to 1 of your opponent's Characters with a
 *  cost of 4 or less."  "[Trigger] Play this card."
 */
import { describe, expect, it } from 'vitest';
import {
  activate,
  act,
  at,
  canActivate,
  choices,
  chooseNone,
  chars,
  hitLeader,
  isRested,
  kind,
  LDR,
  mk,
  pick,
  S,
  VN,
  idle,
  abilities,
} from './helpers-st10-14-ind-g2.ts';

const K = 'ST12-002';
const setup = (opp: (string | { card: string; rested?: boolean })[], mine: object = {}) =>
  mk({ leader: LDR.green, characters: [K], ...mine }, { characters: opp });

describe('ST12-002 Kuina', () => {
  it('[Activate:Main]: rests itself as the cost and rests the chosen opponent Character', () => {
    const g = setup([S.c4]);
    activate(g, at(g, 'p1', 'characters', K));
    expect(isRested(g, at(g, 'p1', 'characters', K))).toBe(true);
    pick(g, at(g, 'p2', 'characters', S.c4));
    expect(isRested(g, at(g, 'p2', 'characters', S.c4))).toBe(true);
  });

  it('a cost of 4 is the boundary: cost 5 is not offered, cost 4 and below are', () => {
    const g = setup([S.c5, S.c4, S.c1]);
    activate(g, at(g, 'p1', 'characters', K));
    expect(choices(g).sort()).toEqual(
      [at(g, 'p2', 'characters', S.c4), at(g, 'p2', 'characters', S.c1)].sort(),
    );
  });

  it('only a Character can be rested, not the opponent Leader', () => {
    const g = setup([S.c2]);
    activate(g, at(g, 'p1', 'characters', K));
    expect(choices(g)).not.toContain(g.leader('p2'));
  });

  it('"up to 1": may choose nothing, but Kuina stays rested (the cost is paid)', () => {
    const g = setup([S.c2]);
    activate(g, at(g, 'p1', 'characters', K));
    chooseNone(g);
    expect(isRested(g, at(g, 'p2', 'characters', S.c2))).toBe(false);
    expect(isRested(g, at(g, 'p1', 'characters', K))).toBe(true);
  });

  it('rests at most one Character', () => {
    const g = setup([S.c2, S.c3]);
    activate(g, at(g, 'p1', 'characters', K));
    pick(g, at(g, 'p2', 'characters', S.c2));
    expect(isRested(g, at(g, 'p2', 'characters', S.c3))).toBe(false);
    expect(idle(g)).toBe(true);
  });

  it('cannot be activated while Kuina is already rested (the rest cost cannot be paid)', () => {
    const g = setup([S.c2], { characters: [{ card: K, rested: true }] });
    expect(canActivate(g, at(g, 'p1', 'characters', K))).toBe(false);
  });

  it('cannot be activated a second time in the same turn (it is rested after the first)', () => {
    const g = setup([S.c2, S.c3]);
    activate(g, at(g, 'p1', 'characters', K));
    pick(g, at(g, 'p2', 'characters', S.c2));
    expect(abilities(g, at(g, 'p1', 'characters', K))).toEqual([]);
  });

  it('is usable the turn it is played (no summoning-sickness restriction on [Activate:Main])', () => {
    const g = mk(
      { leader: LDR.green, characters: [{ card: K, playedThisTurn: true }] },
      { characters: [S.c2] },
    );
    expect(canActivate(g, at(g, 'p1', 'characters', K))).toBe(true);
  });

  it('[Trigger] Play this card: a Life card Kuina can be played when the Trigger is activated', () => {
    const g = mk(
      { leader: LDR.green, life: [K, VN.mohji, VN.mohji] },
      { characters: [S.c6] },
      'p2',
    );
    hitLeader(g, at(g, 'p2', 'characters', S.c6));
    expect(kind(g)).toBe('trigger');
    act(g, { type: 'trigger', activate: true });
    expect(chars(g, 'p1')).toEqual([K]);
    expect(g.zone('p1', 'hand')).toHaveLength(0);
  });

  it('[Trigger] declined: Kuina goes to the hand instead', () => {
    const g = mk(
      { leader: LDR.green, life: [K, VN.mohji, VN.mohji] },
      { characters: [S.c6] },
      'p2',
    );
    hitLeader(g, at(g, 'p2', 'characters', S.c6));
    act(g, { type: 'trigger', activate: false });
    expect(chars(g, 'p1')).toEqual([]);
    expect(g.zone('p1', 'hand').map((c) => c.card)).toEqual([K]);
  });
});
