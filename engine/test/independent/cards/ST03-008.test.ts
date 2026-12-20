/**
 * ST03-008 Trafalgar Law (Character, Blue, cost 1, 1000, no Counter, {Heart Pirates}/{The Seven Warlords of the Sea}).
 * "[Blocker]" only.
 */
import { describe, expect, it } from 'vitest';
import { act, at, attack, chars, endBattle, pos, VN } from './helpers-st0109-ind-g2.ts';
import { blockers } from '../helpers.ts';

const U = 'ST03-008';

function attacked(active = true) {
  const g = pos({ characters: [{ card: U, rested: !active }] }, { characters: [VN.c3] }, 'p2');
  attack(g, at(g, 'p2', 'characters', VN.c3), g.leader('p1'));
  return g;
}

describe('ST03-008 Trafalgar Law', () => {
  it('[Blocker]: an active Law is offered as a blocker against an attack on my Leader', () => {
    const g = attacked();
    expect(blockers(g)).toEqual([at(g, 'p1', 'characters', U)]);
  });

  it('blocking redirects the attack: the Leader loses no Life and Law (1000) is K.O.’d by a 5000 attacker', () => {
    const g = attacked();
    act(g, { type: 'block', blocker: at(g, 'p1', 'characters', U) });
    endBattle(g);
    expect(g.life('p1')).toBe(3);
    expect(chars(g, 'p1')).toEqual([]);
    expect(g.zone('p1', 'trash').map((c) => c.card)).toEqual([U]);
  });

  it('a rested Law is not a legal blocker', () => {
    const g = attacked(false);
    expect(blockers(g)).toEqual([]);
  });
});
