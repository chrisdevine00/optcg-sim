/** P-056 Roronoa Zoro. */
import { describe, expect, it } from 'vitest';
import {
  accept,
  dec,
  decline,
  don,
  expectDecision,
  game,
  hand,
  none,
  PLAIN_BLUE,
  pick,
  play,
  V,
} from './helpers.ts';
import { canPick } from './helpers-w5c1.ts';

const ID = 'P-056';

describe("P-056 Roronoa Zoro: [On Play] (2): return up to 1 Character with a cost of 5 or less to the owner's hand", () => {
  const start = (active = 6) =>
    game(
      {
        leader: PLAIN_BLUE,
        hand: [ID],
        characters: [V.c5, V.c6],
        costArea: { active, rested: 0 },
      },
      { leader: PLAIN_BLUE, characters: [V.c5, V.c7] },
    );

  it("pays 2 DON!! and returns a Character with cost 5 or less (an opponent's here)", () => {
    const g = start();
    play(g, ID);
    accept(g);
    expectDecision(g, 'choose', 'p1');
    expect(canPick(g, g.find('p2', 'characters', V.c5))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c7))).toBe(false); // cost 7
    expect(canPick(g, g.find('p1', 'characters', V.c6))).toBe(false); // cost 6
    pick(g, [g.find('p2', 'characters', V.c5)]);
    expect(hand(g, 'p2')).toEqual([V.c5]);
    expect(don(g, 'p1').rested ?? 0).toBeGreaterThanOrEqual(2);
  });

  it('may return one of your own Characters instead', () => {
    const g = start();
    play(g, ID);
    accept(g);
    expect(canPick(g, g.find('p1', 'characters', V.c5))).toBe(true);
    pick(g, [g.find('p1', 'characters', V.c5)]);
    expect(hand(g, 'p1')).toEqual([V.c5]);
  });

  it('declining pays nothing and returns nothing', () => {
    const g = start();
    play(g, ID);
    decline(g);
    expect(hand(g, 'p2')).toHaveLength(0);
    expect(g.zone('p2', 'characters')).toHaveLength(2);
  });

  it('"up to 1": the cost is paid and nothing need be returned', () => {
    const g = start();
    play(g, ID);
    accept(g);
    none(g);
    expect(g.zone('p2', 'characters')).toHaveLength(2);
    expect(g.zone('p1', 'characters')).toHaveLength(3);
  });

  it('with fewer than 2 active DON!! left after playing it the cost cannot be paid', () => {
    const g = start(5); // 4 for Zoro, 1 left
    play(g, ID);
    expect(dec(g)?.kind).toBe('main');
    expect(g.zone('p2', 'characters')).toHaveLength(2);
  });
});
