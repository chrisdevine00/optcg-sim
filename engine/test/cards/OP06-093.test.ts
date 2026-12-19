/** OP06-093 Perona. */
import { describe, expect, it } from 'vitest';
import { expectDecision, pick, play, V, dec, none } from './helpers.ts';
import { fill, mk, mode, names } from './helpers-op06g4.ts';

const ID = 'OP06-093';
const start = (handSize: number, chars: string[] = []) => {
  const g = mk({ hand: [ID] }, { hand: fill(handSize, V.c1), characters: chars });
  play(g, ID);
  return g;
};

describe('OP06-093 Perona', () => {
  it('[On Play] with 5 cards in the opponent hand, mode 1: the opponent trashes 1 card of their choice', () => {
    const g = start(5);
    mode(g, 0);
    expectDecision(g, 'choose', 'p2');
    pick(g, [g.zone('p2', 'hand')[2]!.instance]);
    expect(g.zone('p2', 'hand')).toHaveLength(4);
    expect(g.zone('p2', 'trash')).toHaveLength(1);
  });

  it('mode 2: up to 1 opponent Character gets -3 cost during this turn', () => {
    const g = start(6, [V.c5]);
    mode(g, 1);
    const c = g.find('p2', 'characters', V.c5);
    pick(g, [c]);
    expect(g.card(c).cost).toBe(2);
    expect(g.zone('p2', 'hand')).toHaveLength(6);
  });

  it('mode 2 "up to 1" may be left empty', () => {
    const g = start(5, [V.c5]);
    mode(g, 1);
    none(g);
    expect(g.card(g.find('p2', 'characters', V.c5)).cost).toBe(5);
  });

  it('with 4 cards in the opponent hand nothing is offered', () => {
    const g = start(4, [V.c5]);
    expect(dec(g)?.kind).toBe('main');
    expect(g.zone('p2', 'hand')).toHaveLength(4);
    expect(g.card(g.find('p2', 'characters', V.c5)).cost).toBe(5);
  });

  it('the boundary is exactly 5 (4 does nothing, 5 asks)', () => {
    expect(dec(start(5))?.kind).toBe('choose');
    expect(dec(start(4))?.kind).toBe('main');
    expect(names(start(4), 'p1', 'characters')).toEqual([ID]);
  });
});
