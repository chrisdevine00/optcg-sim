/** OP07-025 Coribou. */
import { describe, expect, it } from 'vitest';
import {
  at,
  choices,
  expectDecision,
  hand,
  isRested,
  mk,
  none,
  pick,
  play,
  V,
} from './helpers-op07g2.ts';

const ID = 'OP07-025';
const CARIBOU3 = 'OP01-007'; // cost 3
const CARIBOU4 = 'OP10-104'; // cost 4
const CARIBOU5 = 'OP17-101'; // cost 5
const start = (handCards: string[]) => {
  const g = mk({ hand: [ID, ...handCards] });
  play(g, ID);
  return g;
};

describe('OP07-025 Coribou', () => {
  it('[On Play]: plays a [Caribou] with a cost of 4 or less from hand, rested', () => {
    const g = start([CARIBOU3, CARIBOU4, CARIBOU5, V.c1]);
    expectDecision(g, 'choose', 'p1');
    // Cost 3 and 4 (the boundary); not cost 5, not another name.
    expect(choices(g).sort()).toEqual(
      [g.find('p1', 'hand', CARIBOU3), g.find('p1', 'hand', CARIBOU4)].sort(),
    );
    pick(g, [g.find('p1', 'hand', CARIBOU4)]);
    const played = at(g, 'p1', 'characters', CARIBOU4);
    expect(isRested(g, played)).toBe(true);
    expect(hand(g, 'p1')).toHaveLength(3);
  });

  it('"up to 1": may play nothing', () => {
    const g = start([CARIBOU3]);
    none(g);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([ID]);
  });

  it('with no [Caribou] in hand nothing happens (the pick is on public facts, asked at max 0)', () => {
    const g = start([CARIBOU5, V.c1]);
    if (choices(g).length > 0) none(g);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([ID]);
    expect(hand(g, 'p1')).toHaveLength(2);
  });
});
