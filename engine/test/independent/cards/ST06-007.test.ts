/**
 * ST06-007 Tsuru (Black Character, cost 2, 2000, Counter +1000, {Navy}). "[Blocker]" only.
 */
import { describe, expect, it } from 'vitest';
import { at, attack, blockers, chars, pos, resolveHits, VN, act } from './helpers-st0109-ind-g4.ts';

const U = 'ST06-007';

describe('ST06-007 Tsuru', () => {
  it('has the Blocker keyword', () => {
    const g = pos({ characters: [U] }, {});
    expect(g.card(at(g, 'p1', 'characters', U)).keywords).toContain('Blocker');
  });

  it('can block: the attack is redirected to Tsuru and the Leader loses no Life', () => {
    const g = pos({ characters: [U] }, { characters: [VN.c1] }, 'p2');
    attack(g, at(g, 'p2', 'characters', VN.c1), g.leader('p1'));
    const tsuru = at(g, 'p1', 'characters', U);
    expect(blockers(g)).toEqual([tsuru]);
    act(g, { type: 'block', blocker: tsuru });
    resolveHits(g);
    expect(g.zone('p1', 'life')).toHaveLength(3);
    // 2000 power loses to 3000 power: Tsuru is K.O.d
    expect(chars(g)).toEqual([]);
  });

  it('a rested Tsuru cannot block', () => {
    const g = pos({ characters: [{ card: U, rested: true }] }, { characters: [VN.c1] }, 'p2');
    attack(g, at(g, 'p2', 'characters', VN.c1), g.leader('p1'));
    expect(blockers(g)).toEqual([]);
  });
});
