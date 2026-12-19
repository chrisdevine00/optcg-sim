/**
 * OP01-019 Bartolomeo (Character, Red, cost 2, 2000, Counter +1000, {Supernovas}/{Barto Club}).
 * "[Blocker] [DON!! x2] [Opponent's Turn] This Character gains +3000 power."
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  attack,
  blockers,
  count,
  kind,
  myTurn,
  noDefence,
  SG,
  side,
  theirTurn,
  trash,
} from './helpers-op01-ind-g1.ts';

const B = 'OP01-019';

function theirs(don: number, attacker: string) {
  const g = theirTurn(
    side(SG.blueLeader, SG.blue1, { characters: [{ card: B, don }] as never }),
    side(SG.redLeader, SG.red1, { characters: [attacker] }),
  );
  return g;
}

describe('OP01-019 Bartolomeo: [Blocker]; [DON!! x2] [Opponent’s Turn] +3000 power', () => {
  it('on the opponent’s turn with 2 DON!! it has 5000 power', () => {
    const g = theirs(2, SG.red3);
    expect(g.power(g.find('p1', 'characters', B))).toBe(5000);
  });

  it('with only 1 DON!! it has 2000 power on the opponent’s turn', () => {
    const g = theirs(1, SG.red3);
    expect(g.power(g.find('p1', 'characters', B))).toBe(2000);
  });

  it('with 3 DON!! it still gains only +3000 (it does not stack): 5000', () => {
    const g = theirs(3, SG.red3);
    expect(g.power(g.find('p1', 'characters', B))).toBe(5000);
  });

  it('on my own turn the bonus does not apply: 2000 base, +1000 per DON!! given: 4000', () => {
    const g = myTurn(
      side(SG.blueLeader, SG.blue1, { characters: [{ card: B, don: 2 }] as never }),
      side(SG.redLeader, SG.red1),
    );
    expect(g.power(g.find('p1', 'characters', B))).toBe(4000);
  });

  it('with no DON!! it has 2000 power on either turn', () => {
    const g = theirs(0, SG.red3);
    expect(g.power(g.find('p1', 'characters', B))).toBe(2000);
  });

  it('[Blocker]: it can block an attack on my Leader', () => {
    const g = theirs(0, SG.red3);
    attack(g, g.find('p2', 'characters', SG.red3), g.leader('p1'));
    expect(blockers(g)).toEqual([g.find('p1', 'characters', B)]);
  });

  it('a 2-DON!! Bartolomeo blocking a 4000 attacker survives (5000 vs 4000)', () => {
    const g = theirs(2, SG.red2); // Sai, 4000
    attack(g, g.find('p2', 'characters', SG.red2), g.leader('p1'));
    act(g, { type: 'block', blocker: g.find('p1', 'characters', B) });
    noDefence(g);
    expect(count(g, 'p1', 'characters')).toBe(1);
    expect(trash(g, 'p1')).toEqual([]);
  });

  it('a Bartolomeo without DON!! blocking the same 4000 attacker is K.O.’d', () => {
    const g = theirs(0, SG.red2);
    attack(g, g.find('p2', 'characters', SG.red2), g.leader('p1'));
    act(g, { type: 'block', blocker: g.find('p1', 'characters', B) });
    noDefence(g);
    expect(trash(g, 'p1')).toEqual([B]);
  });

  it('the +3000 is a tie-breaker too: 5000 vs a 5000 attacker is K.O.’d (attacker power is not lower)', () => {
    const g = theirs(2, SG.red3); // Marco, 5000
    attack(g, g.find('p2', 'characters', SG.red3), g.leader('p1'));
    act(g, { type: 'block', blocker: g.find('p1', 'characters', B) });
    noDefence(g);
    expect(trash(g, 'p1')).toEqual([B]);
    expect(kind(g)).toBe('main');
  });
});
