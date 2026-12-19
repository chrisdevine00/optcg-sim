/** OP05-118 Kaido: [On Play] draw 4 cards if your opponent has 3 or less Life cards. */
import { describe, expect, it } from 'vitest';
import { hand, play, times, PURPLE, V } from './helpers.ts';
import { mk } from './helpers-a09g1.ts';

const ID = 'OP05-118';
const start = (life: number) =>
  mk(
    { hand: [ID], deck: [V.c1, V.c2, V.c3, V.c4, V.c5], costArea: { active: 10, rested: 0 } },
    { life: times(life, PURPLE) },
  );

describe('OP05-118 Kaido', () => {
  it('draws 4 cards when the opponent has 3 Life', () => {
    const g = start(3);
    play(g, ID);
    expect(hand(g, 'p1')).toEqual([V.c1, V.c2, V.c3, V.c4]);
  });

  it('draws 4 cards when the opponent has no Life', () => {
    const g = start(0);
    play(g, ID);
    expect(hand(g, 'p1')).toHaveLength(4);
  });

  it('draws nothing with 4 Life', () => {
    const g = start(4);
    play(g, ID);
    expect(hand(g, 'p1')).toEqual([]);
  });

  it("reads the opponent's Life, not yours", () => {
    const g = mk(
      {
        hand: [ID],
        life: [V.c1],
        deck: [V.c1, V.c2, V.c3, V.c4],
        costArea: { active: 10, rested: 0 },
      },
      { life: times(5, PURPLE) },
    );
    play(g, ID);
    expect(hand(g, 'p1')).toEqual([]);
  });

  it('is played from the hand for 10 DON!!: not playable with 9', () => {
    const g = mk({ hand: [ID], costArea: { active: 9, rested: 0 } }, {});
    expect(g.legal().some((a) => a.type === 'playCard')).toBe(false);
  });
});
