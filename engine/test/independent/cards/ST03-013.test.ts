/**
 * ST03-013 Boa Hancock (Character, Blue, cost 3, 1000, Counter +1000, {Kuja Pirates}/{The Seven Warlords of the Sea}).
 * "[Blocker]" and "[Trigger] Play this card."
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  at,
  attack,
  chars,
  endBattle,
  hand,
  kind,
  passBlock,
  pos,
  VN,
} from './helpers-st0109-ind-g2.ts';
import { blockers } from '../helpers.ts';

const U = 'ST03-013';

describe('ST03-013 Boa Hancock', () => {
  it('[Blocker]: an active Hancock may block an attack on my Leader', () => {
    const g = pos({ characters: [U] }, { characters: [VN.c3] }, 'p2');
    attack(g, at(g, 'p2', 'characters', VN.c3), g.leader('p1'));
    expect(blockers(g)).toEqual([at(g, 'p1', 'characters', U)]);
    act(g, { type: 'block', blocker: at(g, 'p1', 'characters', U) });
    endBattle(g);
    expect(g.life('p1')).toBe(3);
  });

  it('a rested Hancock cannot block', () => {
    const g = pos({ characters: [{ card: U, rested: true }] }, { characters: [VN.c3] }, 'p2');
    attack(g, at(g, 'p2', 'characters', VN.c3), g.leader('p1'));
    expect(blockers(g)).toEqual([]);
  });

  it('[Trigger] Play this card: revealed from Life it can be played onto my field', () => {
    const g = pos({ life: [U, VN.c1, VN.c1] }, { characters: [VN.c4] }, 'p2');
    attack(g, at(g, 'p2', 'characters', VN.c4), g.leader('p1'));
    passBlock(g);
    act(g, { type: 'endCounter' });
    expect(kind(g)).toBe('trigger');
    act(g, { type: 'trigger', activate: true });
    expect(chars(g)).toEqual([U]);
    expect(hand(g)).toEqual([]);
  });

  it('[Trigger] declined: Hancock goes to my hand and is not played', () => {
    const g = pos({ life: [U, VN.c1, VN.c1] }, { characters: [VN.c4] }, 'p2');
    attack(g, at(g, 'p2', 'characters', VN.c4), g.leader('p1'));
    passBlock(g);
    act(g, { type: 'endCounter' });
    act(g, { type: 'trigger', activate: false });
    expect(hand(g)).toEqual([U]);
    expect(chars(g)).toEqual([]);
  });
});
