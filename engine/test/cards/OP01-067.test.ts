/** OP01-067 Crocodile. */
import { describe, expect, it } from 'vitest';
import { don, play } from './helpers.ts';
import { BLUE_EVENT_1, BLUE_EVENT_2, BLUE_EVENT_3, mk, RED_EVENT_3 } from './helpers-op01g3.ts';

const ID = 'OP01-067';
const spent = (
  hand: string[],
  chars: NonNullable<Parameters<typeof mk>[0]>['characters'],
  card: string,
) => {
  const g = mk({ hand, characters: chars, costArea: { active: 8, rested: 0 } });
  const before = don(g, 'p1').rested;
  play(g, card);
  return don(g, 'p1').rested - before;
};

describe('OP01-067 Crocodile', () => {
  it('has [Banish] (printed)', () => {
    const g = mk({ characters: [ID] });
    expect(g.card(g.find('p1', 'characters', ID)).keywords).toContain('Banish');
  });

  it('[DON!! x1]: a blue Event in your hand costs 1 less', () => {
    expect(spent([BLUE_EVENT_3], [{ card: ID, don: 1 }], BLUE_EVENT_3)).toBe(2);
  });

  it('a non-blue Event costs its printed cost', () => {
    expect(spent([RED_EVENT_3], [{ card: ID, don: 1 }], RED_EVENT_3)).toBe(3);
  });

  it('without a DON!! card given there is no discount', () => {
    expect(spent([BLUE_EVENT_3], [ID], BLUE_EVENT_3)).toBe(3);
  });

  it('QA-OP01 Q54: with several of them the cost never goes below 0', () => {
    const two = [
      { card: ID, don: 1 },
      { card: ID, don: 1 },
    ];
    expect(spent([BLUE_EVENT_3], two, BLUE_EVENT_3)).toBe(1);
    expect(spent([BLUE_EVENT_2], two, BLUE_EVENT_2)).toBe(0);
    expect(spent([BLUE_EVENT_1], two, BLUE_EVENT_1)).toBe(0);
  });
});

describe('OP01-067 Crocodile: the Event’s cost really changes (owner, OP-01.17, 2026-12-21)', () => {
  const costInHand = (
    card: string,
    chars: NonNullable<Parameters<typeof mk>[0]>['characters'],
  ): number | null => {
    const g = mk({ hand: [card], characters: chars });
    return g.card(g.find('p1', 'hand', card)).cost;
  };

  it('[DON!! x1]: a blue Event in your hand has a cost 1 lower, for any effect that reads it', () => {
    expect(costInHand(BLUE_EVENT_3, [{ card: ID, don: 1 }])).toBe(2);
    expect(costInHand(BLUE_EVENT_3, [ID])).toBe(3);
    expect(costInHand(RED_EVENT_3, [{ card: ID, don: 1 }])).toBe(3);
  });

  it('QA-OP01 Q54: the cost floors at 0', () => {
    const two = [
      { card: ID, don: 1 },
      { card: ID, don: 1 },
    ];
    expect(costInHand(BLUE_EVENT_3, two)).toBe(1);
    expect(costInHand(BLUE_EVENT_1, two)).toBe(0);
  });
});
