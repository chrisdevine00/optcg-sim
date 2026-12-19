/** OP05-101 Ohm: with 2 or less Life +1000 power; [On Play] look at 5, reveal up to 1 [Holly] to the hand, rest to the bottom; then play up to 1 [Holly] from your hand. */
import { describe, expect, it } from 'vitest';
import { expectDecision, hand, none, pick, play, V } from './helpers.ts';
import { canPick, mk, settle } from './helpers-a09g1.ts';

const ID = 'OP05-101';
const HOLLY = 'OP05-110';
const deck = (...top: string[]) => [...top, V.c1, V.c2, V.c3, V.c4, V.c5, V.c6, V.c7];

describe('OP05-101 Ohm', () => {
  it('+1000 power with 2 or less Life, not with 3', () => {
    const low = mk({ characters: [ID], life: [V.c1, V.c2] });
    expect(low.power(low.find('p1', 'characters', ID))).toBe(6000);
    const none0 = mk({ characters: [ID], life: [] });
    expect(none0.power(none0.find('p1', 'characters', ID))).toBe(6000);
    const high = mk({ characters: [ID], life: [V.c1, V.c2, V.c3] });
    expect(high.power(high.find('p1', 'characters', ID))).toBe(5000);
  });

  it('[On Play] reveals a [Holly] from the top 5 into the hand, then plays a [Holly] from the hand', () => {
    const g = mk({ hand: [ID], deck: deck(V.c1, HOLLY), costArea: { active: 4, rested: 0 } });
    play(g, ID);
    pick(g, [g.find('p1', 'deck', HOLLY)]);
    settle(g);
    expect(hand(g, 'p1')).toEqual([HOLLY]);
    pick(g, [g.find('p1', 'hand', HOLLY)]);
    expect(
      g
        .zone('p1', 'characters')
        .map((c) => c.card)
        .sort(),
    ).toEqual([HOLLY, ID].sort());
    expect(hand(g, 'p1')).toEqual([]);
  });

  it('with no [Holly] among the 5 cards a [Holly] in the hand can still be played (Q&A OP05 Q44)', () => {
    const g = mk({ hand: [ID, HOLLY], deck: deck(), costArea: { active: 4, rested: 0 } });
    play(g, ID);
    none(g);
    settle(g);
    pick(g, [g.find('p1', 'hand', HOLLY)]);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toContain(HOLLY);
  });

  it('only a card named [Holly] can be taken or played', () => {
    const g = mk({ hand: [ID, V.c1], deck: deck(HOLLY), costArea: { active: 4, rested: 0 } });
    play(g, ID);
    expect(canPick(g, g.find('p1', 'deck', HOLLY))).toBe(true);
    expect(canPick(g, g.find('p1', 'deck', V.c2))).toBe(false);
  });

  it('"up to 1": may take nothing and play nothing; the other 4 cards go to the bottom', () => {
    const g = mk({ hand: [ID, HOLLY], deck: deck(HOLLY), costArea: { active: 4, rested: 0 } });
    play(g, ID);
    none(g);
    settle(g);
    none(g);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([ID]);
    expect(hand(g, 'p1')).toEqual([HOLLY]);
    expectDecision(g, 'main', 'p1');
  });
});
