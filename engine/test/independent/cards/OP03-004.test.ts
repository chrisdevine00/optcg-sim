/**
 * OP03-004 Curiel (Character, Red, cost 3, 4000, Counter +1000, {Whitebeard Pirates}).
 * "This Character cannot attack a Leader on the turn in which it is played. [DON!! x1] This
 * Character gains [Rush]. (This card can attack on the turn in which it is played.)"
 * Scenery: P-015 Sunny-Kun (rested, as a target for Rush).
 */
import { describe, expect, it } from 'vitest';
import type { PlayerSpec } from '@optcg/engine';
import { attackTargets, canAttackAny, myTurn, SC, side } from './helpers-op03-ind-g1.ts';

const CURIEL = 'OP03-004';

function game(curiel: object | string, p2: Partial<PlayerSpec> = {}) {
  return myTurn(
    side(SC.luffy, SC.c1, { characters: [curiel as never] }),
    side(SC.croc, SC.mohji, { characters: [{ card: SC.c1, rested: true }], ...p2 }),
  );
}

const targets = (g: ReturnType<typeof game>) =>
  attackTargets(g, g.find('p1', 'characters', CURIEL));

describe('OP03-004 Curiel: cannot attack a Leader the turn it is played; [DON!! x1] gains [Rush]', () => {
  it('played this turn with 1 DON!!: it can attack a Character (Rush)', () => {
    const g = game({ card: CURIEL, playedThisTurn: true, don: 1 });
    expect(targets(g)).toContain(g.find('p2', 'characters', SC.c1));
  });

  it('played this turn with 1 DON!!: it cannot attack the Leader', () => {
    const g = game({ card: CURIEL, playedThisTurn: true, don: 1 });
    expect(targets(g)).not.toContain(g.leader('p2'));
  });

  it('played this turn without a DON!!: it cannot attack at all (no Rush)', () => {
    const g = game({ card: CURIEL, playedThisTurn: true });
    expect(canAttackAny(g, g.find('p1', 'characters', CURIEL))).toBe(false);
  });

  it('from the next turn it can attack the Leader (without any DON!!)', () => {
    const g = game(CURIEL);
    expect(targets(g)).toContain(g.leader('p2'));
    expect(targets(g)).toContain(g.find('p2', 'characters', SC.c1));
  });

  it('on a later turn with a DON!! it can attack the Leader too', () => {
    const g = game({ card: CURIEL, don: 1 });
    expect(targets(g)).toContain(g.leader('p2'));
  });

  it('the Leader restriction does not stop it attacking a rested Character even with 2 DON!!', () => {
    const g = game({ card: CURIEL, playedThisTurn: true, don: 2 });
    expect(targets(g)).toEqual([g.find('p2', 'characters', SC.c1)]);
  });

  it('with no opposing rested Character and just played with a DON!!, there is no legal attack', () => {
    const g = game({ card: CURIEL, playedThisTurn: true, don: 1 }, { characters: [] });
    expect(canAttackAny(g, g.find('p1', 'characters', CURIEL))).toBe(false);
  });

  it('an active opposing Character cannot be attacked, so only rested ones are targets', () => {
    const g = game({ card: CURIEL, playedThisTurn: true, don: 1 }, { characters: [SC.c1] });
    expect(targets(g)).toEqual([]);
  });
});
