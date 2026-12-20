/**
 * P-018 Bartolomeo (Red Character, cost 2, 3000, no Counter, {FILM}/{Supernovas}/{Barto Club}).
 * "[Blocker]" only.
 */
import { describe, expect, it } from 'vitest';
import { blockers } from '../helpers.ts';
import { at, atMain, blockWith, chars, kind, p2Attacks, pos, VN } from './helpers-st0109-ind-g7.ts';

const B = 'P-018';

describe('P-018 Bartolomeo', () => {
  it('[Blocker]: is offered as a blocker when the opponent attacks the Leader', () => {
    const g = pos({ characters: [B] }, { characters: [VN.c1] }, 'p2');
    p2Attacks(g, at(g, 'p2', 'characters', VN.c1), g.leader('p1'));
    expect(kind(g)).toBe('block');
    expect(blockers(g)).toEqual([at(g, 'p1', 'characters', B)]);
  });

  it('blocking redirects the attack: the Leader takes no damage and a 3000 vs 3000 tie K.O.s Bartolomeo', () => {
    const g = pos({ characters: [B] }, { characters: [VN.c1] }, 'p2');
    p2Attacks(g, at(g, 'p2', 'characters', VN.c1), g.leader('p1'));
    blockWith(g, at(g, 'p1', 'characters', B));
    expect(g.zone('p1', 'life')).toHaveLength(3);
    expect(chars(g, 'p1')).toEqual([]);
    expect(atMain(g, 'p2')).toBe(true);
  });

  it('a rested Bartolomeo cannot block', () => {
    const g = pos({ characters: [{ card: B, rested: true }] }, { characters: [VN.c1] }, 'p2');
    p2Attacks(g, at(g, 'p2', 'characters', VN.c1), g.leader('p1'));
    expect(blockers(g)).toEqual([]);
  });
});
