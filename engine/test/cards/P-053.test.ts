/** P-053 Nami. */
import { describe, expect, it } from 'vitest';
import {
  BLUE,
  expectDecision,
  game,
  hand,
  none,
  PLAIN_BLUE,
  pick,
  play,
  times,
  V,
} from './helpers.ts';
import { canPick } from './helpers-w5c1.ts';

const ID = 'P-053';

describe("P-053 Nami: [On Play] if you have 3 or less cards in hand, return up to 1 of your opponent's Characters with a cost of 3 or less to the owner's hand", () => {
  const start = (rest: number) =>
    game(
      {
        leader: PLAIN_BLUE,
        hand: [ID, ...times(rest, BLUE)],
        characters: [V.c1],
        costArea: { active: 3, rested: 0 },
      },
      { leader: PLAIN_BLUE, characters: [V.c3, V.c4] },
    );

  it('with 3 cards left in hand returns an opponent Character with cost 3 or less', () => {
    const g = start(3);
    play(g, ID);
    expectDecision(g, 'choose', 'p1');
    expect(canPick(g, g.find('p2', 'characters', V.c3))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c4))).toBe(false); // cost 4
    expect(canPick(g, g.find('p1', 'characters', V.c1))).toBe(false); // your own Character
    pick(g, [g.find('p2', 'characters', V.c3)]);
    expect(hand(g, 'p2')).toEqual([V.c3]);
  });

  it('boundary: with 4 cards left in hand nothing happens', () => {
    const g = start(4);
    play(g, ID);
    expect(g.zone('p2', 'characters')).toHaveLength(2);
    expect(hand(g, 'p2')).toHaveLength(0);
  });

  it('the count is read after Nami left the hand (3 others is enough)', () => {
    const g = start(3);
    expect(hand(g, 'p1')).toHaveLength(4);
    play(g, ID);
    expectDecision(g, 'choose', 'p1');
  });

  it('"up to 1": may return nothing', () => {
    const g = start(0);
    play(g, ID);
    none(g);
    expect(g.zone('p2', 'characters')).toHaveLength(2);
  });

  it('returns exactly one Character', () => {
    const g = game(
      { leader: PLAIN_BLUE, hand: [ID], costArea: { active: 3, rested: 0 } },
      { leader: PLAIN_BLUE, characters: [V.c3, V.c2] },
    );
    play(g, ID);
    pick(g, [g.find('p2', 'characters', V.c2)]);
    expect(g.zone('p2', 'characters').map((c) => c.card)).toEqual([V.c3]);
  });
});
