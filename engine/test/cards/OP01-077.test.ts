/** OP01-077 Perona. */
import { describe, expect, it } from 'vitest';
import { expectDecision, option, play, times, BLUE } from './helpers.ts';
import { finishOrder, mk, V } from './helpers-op01g4.ts';

const ID = 'OP01-077';
const top5 = [V.c1, V.c2, V.c3, V.c4, V.c5];
const start = (deck: string[] = [...top5, ...times(5, BLUE)]) => {
  const g = mk({ hand: [ID], deck });
  play(g, ID);
  return g;
};
const deckOf = (g: ReturnType<typeof mk>) => g.zone('p1', 'deck').map((c) => c.card);

describe('OP01-077 Perona', () => {
  it('[On Play]: looks at 5 and places all of them on top, in an order you choose', () => {
    const g = start();
    const d = expectDecision(g, 'choose', 'p1');
    expect(d.options?.map((o) => o.id)).toEqual(['top', 'bottom']);
    option(g, 'top');
    finishOrder(g);
    expect(deckOf(g).slice(0, 5).sort()).toEqual([...top5].sort());
    expect(deckOf(g).slice(5)).toEqual(times(5, BLUE));
  });

  it('QA-OP01 Q61: all 5 go to one end: there is no split offer (top or bottom only)', () => {
    const g = start();
    option(g, 'bottom');
    finishOrder(g);
    expect(deckOf(g).slice(0, 5)).toEqual(times(5, BLUE));
    expect(deckOf(g).slice(5).sort()).toEqual([...top5].sort());
    expectDecision(g, 'main', 'p1');
  });

  it('QA-OP01 Q62: usable with 4 or fewer cards in the deck: looks at what is there', () => {
    const g = start([V.c1, V.c2, V.c3, V.c4]);
    option(g, 'top');
    finishOrder(g);
    expect(deckOf(g)).toHaveLength(4);
    expectDecision(g, 'main', 'p1');
  });

  it('takes nothing into the hand and does not touch the opponent deck', () => {
    const g = start();
    option(g, 'bottom');
    finishOrder(g);
    expect(g.zone('p1', 'hand')).toHaveLength(0);
    expect(g.zone('p2', 'deck')).toHaveLength(10);
  });
});
