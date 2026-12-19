/** ST11-004 New Genesis. */
import { describe, expect, it } from 'vitest';
import { addMost, dec, don, hand, none, pick, play, V } from './helpers.ts';
import { canPick, mk, UTA } from './helpers-st1011g1.ts';

const ID = 'ST11-004';
const FILM_EVENT = 'ST11-005'; // {FILM}
const FILM_CHAR = 'ST11-002';
const orderAll = (g: ReturnType<typeof mk>) => {
  while (dec(g)?.kind === 'order') g.act(g.legal().find((a) => a.type === 'order')!);
};
/** One card is paid for by the cost: give 1 active DON!! to start with. */
const board = (leader: string, deck: string[]) =>
  mk({ leader, hand: [ID], deck, costArea: { active: 1, rested: 2 } });

describe('ST11-004 New Genesis', () => {
  it('[Main] with an [Uta] Leader: look at 3, add up to 1 {FILM} card other than [New Genesis], rest at the bottom, set up to 1 DON!! as active', () => {
    const g = board(UTA, [V.c1, FILM_CHAR, V.c2, V.c3]);
    play(g, ID);
    pick(g, [g.find('p1', 'deck', FILM_CHAR)]);
    orderAll(g);
    expect(hand(g, 'p1')).toEqual([FILM_CHAR]);
    expect(
      g
        .zone('p1', 'deck')
        .slice(0, 1)
        .map((c) => c.card),
    ).toEqual([V.c3]);
    const tail = g
      .zone('p1', 'deck')
      .slice(-2)
      .map((c) => c.card);
    expect(tail.sort()).toEqual([V.c1, V.c2].sort());
    addMost(g);
    expect(don(g, 'p1').active).toBe(1);
  });

  it('[New Genesis] itself cannot be added, another {FILM} card can', () => {
    const g = board(UTA, [ID, FILM_EVENT, V.c2, V.c3]);
    play(g, ID);
    expect(canPick(g, g.find('p1', 'deck', ID))).toBe(false);
    expect(canPick(g, g.find('p1', 'deck', FILM_EVENT))).toBe(true);
    // A card that is not {FILM} is not a candidate either.
    expect(canPick(g, g.find('p1', 'deck', V.c2))).toBe(false);
  });

  it('QA-ST11 Q2: even when no card is added, 1 DON!! is still set as active', () => {
    const g = board(UTA, [V.c1, V.c2, V.c3, V.c4]);
    play(g, ID);
    none(g);
    orderAll(g);
    expect(hand(g, 'p1')).toEqual([]);
    expect(dec(g)?.options).toBeDefined();
    addMost(g);
    expect(don(g, 'p1').active).toBe(1);
  });

  it('R6: with any other Leader neither part happens', () => {
    const g = board('ST04-001', [V.c1, FILM_CHAR, V.c2, V.c3]);
    play(g, ID);
    expect(dec(g)?.kind).toBe('main');
    expect(don(g, 'p1').active).toBe(0);
    expect(g.zone('p1', 'deck')[0]!.card).toBe(V.c1);
  });
});
