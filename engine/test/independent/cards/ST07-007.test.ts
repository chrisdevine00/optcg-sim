/**
 * ST07-007 Charlotte Brulee (Yellow Character, cost 3, 1000, Counter +1000, {Big Mom Pirates}).
 * "[Blocker]"  "[Trigger] Play this card."
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  at,
  attack,
  blockers,
  chars,
  hand,
  kind,
  passBlock,
  pos,
  resolveHits,
  VN,
} from './helpers-st0109-ind-g4.ts';

const U = 'ST07-007';

describe('ST07-007 Charlotte Brulee', () => {
  it('has [Blocker] and can block, protecting the Leader', () => {
    const g = pos({ characters: [U] }, { characters: [VN.c1] }, 'p2');
    expect(g.card(at(g, 'p1', 'characters', U)).keywords).toContain('Blocker');
    attack(g, at(g, 'p2', 'characters', VN.c1), g.leader('p1'));
    const brulee = at(g, 'p1', 'characters', U);
    expect(blockers(g)).toEqual([brulee]);
    act(g, { type: 'block', blocker: brulee });
    resolveHits(g);
    expect(g.zone('p1', 'life')).toHaveLength(3);
  });

  it('[Trigger] Play this card: revealed as a Life card, it enters the field instead of the hand', () => {
    const g = pos({ life: [U, VN.c1, VN.c1] }, { characters: [VN.c6] }, 'p2');
    attack(g, at(g, 'p2', 'characters', VN.c6), g.leader('p1'));
    passBlock(g);
    act(g, { type: 'endCounter' });
    expect(kind(g)).toBe('trigger');
    act(g, { type: 'trigger', activate: true });
    expect(chars(g)).toEqual([U]);
    expect(hand(g)).toEqual([]);
    expect(g.zone('p1', 'life')).toHaveLength(2);
  });

  it('[Trigger] declined: the card goes to hand and nothing is played', () => {
    const g = pos({ life: [U, VN.c1, VN.c1] }, { characters: [VN.c6] }, 'p2');
    attack(g, at(g, 'p2', 'characters', VN.c6), g.leader('p1'));
    passBlock(g);
    act(g, { type: 'endCounter' });
    act(g, { type: 'trigger', activate: false });
    expect(chars(g)).toEqual([]);
    expect(hand(g)).toEqual([U]);
  });

  it('played by its [Trigger], it can block a later attack in the same turn', () => {
    const g = pos({ life: [U, VN.c1, VN.c1] }, { characters: [VN.c6, VN.c5] }, 'p2');
    attack(g, at(g, 'p2', 'characters', VN.c6), g.leader('p1'));
    passBlock(g);
    act(g, { type: 'endCounter' });
    act(g, { type: 'trigger', activate: true });
    attack(g, at(g, 'p2', 'characters', VN.c5), g.leader('p1'));
    expect(blockers(g)).toEqual([at(g, 'p1', 'characters', U)]);
  });
});
