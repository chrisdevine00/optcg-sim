/** OP04-092 Rebecca. */
import { describe, expect, it } from 'vitest';
import { expectDecision, hand, none, pick, play, trash, V } from './helpers.ts';
import { canPick, DRESS2, DRESS3, mk, OTHER_LEADER } from './helpers-op04g4.ts';

const ID = 'OP04-092';
const start = (deck: string[]) => mk({ leader: OTHER_LEADER, hand: [ID], deck });

describe('OP04-092 Rebecca', () => {
  it('[On Play] look at 3, add up to 1 {Dressrosa} card other than [Rebecca] to hand, trash the rest', () => {
    const g = start([V.c1, DRESS2, ID, DRESS3, V.c2]);
    play(g, ID);
    expect(canPick(g, g.find('p1', 'deck', DRESS2))).toBe(true);
    expect(canPick(g, g.find('p1', 'deck', ID))).toBe(false); // another [Rebecca]
    expect(canPick(g, g.find('p1', 'deck', V.c1))).toBe(false);
    pick(g, [g.find('p1', 'deck', DRESS2)]);
    expect(hand(g, 'p1')).toEqual([DRESS2]);
    expect(trash(g, 'p1').sort()).toEqual([ID, V.c1].sort());
    expect(g.zone('p1', 'deck').map((c) => c.card)).toEqual([DRESS3, V.c2]);
  });

  it('"up to 1": may take nothing; the 3 cards are trashed', () => {
    const g = start([DRESS2, DRESS3, V.c1, V.c2]);
    play(g, ID);
    none(g);
    expect(hand(g, 'p1')).toEqual([]);
    expect(trash(g, 'p1')).toHaveLength(3);
  });

  it('no eligible card among the 3: the look is shown (max 0) and all are trashed', () => {
    const g = start([V.c1, V.c2, V.c3, DRESS2]);
    play(g, ID);
    const d = expectDecision(g, 'choose', 'p1');
    expect(d.max).toBe(0);
    g.act({ type: 'done' });
    expect(trash(g, 'p1')).toHaveLength(3);
    expect(g.zone('p1', 'deck').map((c) => c.card)).toEqual([DRESS2]);
  });

  it('a {Dressrosa} card is taken whatever its category (a Character here)', () => {
    const g = start([DRESS3, V.c1, V.c2]);
    play(g, ID);
    pick(g, [g.find('p1', 'deck', DRESS3)]);
    expect(hand(g, 'p1')).toEqual([DRESS3]);
  });

  it('only 1 card may be taken even with two eligible', () => {
    const g = start([DRESS2, DRESS3, V.c1]);
    play(g, ID);
    pick(g, [g.find('p1', 'deck', DRESS2)]);
    expect(hand(g, 'p1')).toHaveLength(1);
    expect(trash(g, 'p1')).toContain(DRESS3);
  });
});
