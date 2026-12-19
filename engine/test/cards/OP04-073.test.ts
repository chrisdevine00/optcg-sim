/** OP04-073 Mr.13 & Ms.Friday. */
import { describe, expect, it } from 'vitest';
import { addMost, don, expectDecision, hand, pick, trash } from './helpers.ts';
import {
  activate,
  BW_CARD,
  BW_LEADER,
  canActivate,
  canPick,
  mk,
  NON_DRESS,
} from './helpers-op04g4.ts';
import { damageWith } from './helpers-op04g3.ts';

const ID = 'OP04-073';
const start = (chars: string[], active = 3) =>
  mk({ leader: BW_LEADER, characters: chars, costArea: { active, rested: 0 } }, undefined, active);

describe('OP04-073 Mr.13 & Ms.Friday', () => {
  it('[Activate: Main] trash this and another {Baroque Works} Character: add 1 DON!! active', () => {
    const g = start([ID, BW_CARD, BW_CARD, NON_DRESS], 2);
    const self = g.find('p1', 'characters', ID);
    activate(g, self, 'activate');
    expect(canPick(g, g.find('p1', 'characters', BW_CARD, 0))).toBe(true);
    expect(canPick(g, g.find('p1', 'characters', BW_CARD, 1))).toBe(true);
    expect(canPick(g, g.find('p1', 'characters', NON_DRESS))).toBe(false);
    expect(canPick(g, self)).toBe(false);
    pick(g, [g.find('p1', 'characters', BW_CARD, 1)]);
    addMost(g);
    expect(don(g, 'p1')).toMatchObject({ active: 3, rested: 0 });
    expect(
      g
        .zone('p1', 'trash')
        .map((c) => c.card)
        .sort(),
    ).toEqual([BW_CARD, ID].sort());
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([BW_CARD, NON_DRESS]);
  });

  it('a lone other {Baroque Works} Character (a second Mr.13 included) is taken without a pick', () => {
    const g = start([ID, ID]);
    const a = g.find('p1', 'characters', ID, 0);
    expect(canActivate(g, a, 'activate')).toBe(true);
    activate(g, a, 'activate');
    addMost(g);
    expect(g.zone('p1', 'characters')).toHaveLength(0);
    expect(trash(g, 'p1')).toEqual([ID, ID]);
  });

  it('must not be offered with no other {Baroque Works} Character', () => {
    const g = start([ID, NON_DRESS]);
    expect(canActivate(g, g.find('p1', 'characters', ID), 'activate')).toBe(false);
  });

  it('the trashes are not K.O.s', () => {
    const g = start([ID, BW_CARD]);
    activate(g, g.find('p1', 'characters', ID), 'activate');
    addMost(g);
    expect(g.events.some((e) => /KO/i.test(e.type))).toBe(false);
    expect(trash(g, 'p1')).toHaveLength(2);
  });

  it('[Trigger] play this card', () => {
    const g = damageWith(ID);
    g.act({ type: 'trigger', activate: true });
    expect(g.zone('p1', 'characters').map((c) => c.card)).toContain(ID);
    expect(hand(g, 'p1')).not.toContain(ID);
    expectDecision(g, 'main', 'p2');
  });
});
