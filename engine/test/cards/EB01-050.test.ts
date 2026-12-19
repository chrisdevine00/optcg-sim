/** EB01-050 ...I Want to Live!! */
import { describe, expect, it } from 'vitest';
import { accept, decline, hand, V } from './helpers.ts';
import { counterStep, useCounter } from './helpers-luffyace.ts';
import { RED_LEADER } from './helpers-eb01g2.ts';

const ID = 'EB01-050';
const trashOf = (n: number) => Array.from({ length: n }, () => V.c1);
const pos = (trashN: number) =>
  counterStep({
    leader: RED_LEADER,
    hand: [ID],
    trash: trashOf(trashN),
    deck: [V.c2, V.c3, V.c4],
    life: [V.c1, V.c1],
    costArea: { active: 5, rested: 0 },
  });

describe('EB01-050 ...I Want to Live!!', () => {
  it('[Counter] with 30 or more cards in the trash: the deck top goes to the top of Life', () => {
    const g = pos(30);
    useCounter(g, ID);
    accept(g);
    expect(g.life('p1')).toBe(3);
    expect(g.zone('p1', 'life')[0]!.card).toBe(V.c2);
    expect(g.zone('p1', 'life')[0]!.faceUp).toBe(false);
    expect(g.zone('p1', 'deck')).toHaveLength(2);
  });

  it('R13: the Event itself is in the trash when it resolves, so 29 before is enough', () => {
    const g = pos(29);
    useCounter(g, ID);
    accept(g);
    expect(g.life('p1')).toBe(3);
  });

  it('28 cards before (29 with the Event): nothing is added', () => {
    const g = pos(28);
    useCounter(g, ID);
    expect(g.life('p1')).toBe(2);
    expect(hand(g, 'p1')).toEqual([]);
  });

  it('"up to 1": may add nothing (declining the card)', () => {
    const g = pos(40);
    useCounter(g, ID);
    decline(g);
    expect(g.life('p1')).toBe(2);
    expect(g.zone('p1', 'deck')).toHaveLength(3);
  });

  it('with an empty deck nothing is added', () => {
    const g = counterStep({
      leader: RED_LEADER,
      hand: [ID],
      trash: trashOf(35),
      deck: [],
      life: [V.c1, V.c1],
      costArea: { active: 5, rested: 0 },
    });
    useCounter(g, ID);
    expect(g.life('p1')).toBe(2);
  });
});
