/** P-103 Portgas.D.Ace. */
import { describe, expect, it } from 'vitest';
import {
  don,
  expectDecision,
  game,
  hand,
  none,
  option,
  pick,
  PLAIN_BLUE,
  PLAIN_PURPLE,
  play,
  V,
} from './helpers.ts';
import { canPick } from './helpers-w3s.ts';

const ID = 'P-103';
const mk = (extra: object = {}) =>
  game(
    {
      leader: PLAIN_PURPLE,
      hand: [ID, V.c1],
      deck: [V.c2, V.c3, V.c4, V.c5],
      costArea: { active: 6, rested: 0 },
      ...extra,
    },
    { leader: PLAIN_BLUE },
  );
const place = (g: ReturnType<typeof mk>, end: 'top' | 'bottom', a: string, b: string) => {
  pick(g, [g.find('p1', 'hand', a), g.find('p1', 'hand', b)]);
  option(g, end);
  expectDecision(g, 'order', 'p1');
  g.act({ type: 'order', first: g.find('p1', 'hand', a) });
};

describe('P-103 Portgas.D.Ace', () => {
  it('[On Play] draws 2, places 2 hand cards at the bottom of the deck in any order, then gives up to 1 rested DON!! to your Leader', () => {
    const g = mk();
    play(g, ID);
    expect(hand(g, 'p1')).toHaveLength(3);
    place(g, 'bottom', V.c1, V.c2);
    expect(hand(g, 'p1')).toEqual([V.c3]);
    expect(g.zone('p1', 'deck').map((c) => c.card)).toEqual([V.c4, V.c5, V.c1, V.c2]);
    pick(g, [g.leader('p1')]);
    expect(don(g, 'p1')).toMatchObject({ rested: 3, given: 1 });
    expect(g.power(g.leader('p1'))).toBe(6000);
    expectDecision(g, 'main', 'p1');
  });

  it('may place them on top of the deck', () => {
    const g = mk();
    play(g, ID);
    place(g, 'top', V.c2, V.c3);
    expect(
      g
        .zone('p1', 'deck')
        .slice(0, 2)
        .map((c) => c.card),
    ).toEqual([V.c2, V.c3]);
    expect(g.zone('p1', 'deck')).toHaveLength(4);
    expect(hand(g, 'p1')).toEqual([V.c1]);
  });

  it('exactly 2 cards are placed (not fewer)', () => {
    const g = mk();
    play(g, ID);
    const d = expectDecision(g, 'choose', 'p1');
    expect([d.min, d.max]).toEqual([2, 2]);
  });

  it('"up to 1": the DON!! may be left ungiven; only your Leader is a candidate', () => {
    const g = mk({ characters: [V.c3] });
    play(g, ID);
    place(g, 'bottom', V.c1, V.c2);
    expect(canPick(g, g.leader('p1'))).toBe(true);
    expect(canPick(g, g.find('p1', 'characters', V.c3))).toBe(false);
    none(g);
    expect(don(g, 'p1')).toMatchObject({ given: 0 });
  });

  it('the give is "Then": it happens after the cards are placed, with the Leader holding earlier DON!!', () => {
    const g = mk({ leader: { card: PLAIN_PURPLE, don: 1 } });
    play(g, ID);
    place(g, 'bottom', V.c2, V.c3);
    pick(g, [g.leader('p1')]);
    expect(don(g, 'p1')).toMatchObject({ given: 2 });
  });
});
