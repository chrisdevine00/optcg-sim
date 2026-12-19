/** OP02-058 Buggy. */
import { describe, expect, it } from 'vitest';
import { expectDecision, hand, none, pick, play, V } from './helpers.ts';
import { drainOrders } from './helpers-rgl-penel.ts';
import { canPick, mk, RED } from './helpers-op08g2.ts';

const ID = 'OP02-058';
const CROC = 'OP02-053'; // blue {Impel Down}
const JINBE7 = 'OP17-051'; // blue {Impel Down}
const SPHINX = 'OP02-088'; // purple {Impel Down}
const deck = [V.c1, CROC, SPHINX, ID, JINBE7, V.c2];

describe('OP02-058 Buggy', () => {
  it('[On Play]: looks at 5, reveals up to 1 blue {Impel Down} card other than [Buggy] to the hand, the rest go to the bottom', () => {
    const g = mk(RED, { hand: [ID], deck });
    play(g, ID);
    expectDecision(g, 'choose', 'p1');
    expect(canPick(g, g.find('p1', 'deck', CROC))).toBe(true);
    expect(canPick(g, g.find('p1', 'deck', JINBE7))).toBe(true);
    expect(canPick(g, g.find('p1', 'deck', SPHINX))).toBe(false); // purple
    expect(canPick(g, g.find('p1', 'deck', ID))).toBe(false); // another [Buggy]
    expect(canPick(g, g.find('p1', 'deck', V.c1))).toBe(false);
    pick(g, [g.find('p1', 'deck', CROC)]);
    expect(hand(g, 'p1')).toEqual([CROC]);
    expect(g.eventsOfType('CardRevealed').at(-1)!.card).toBe(CROC);
    drainOrders(g);
    expect(g.zone('p1', 'deck')[0]!.card).toBe(V.c2);
    expect(g.zone('p1', 'deck')).toHaveLength(deck.length - 1);
  });

  it('"up to 1": may take nothing even with a match', () => {
    const g = mk(RED, { hand: [ID], deck });
    play(g, ID);
    none(g);
    drainOrders(g);
    expect(hand(g, 'p1')).toEqual([]);
    expect(g.zone('p1', 'deck')[0]!.card).toBe(V.c2);
  });

  it('only the top 5 cards are looked at', () => {
    const g = mk(RED, { hand: [ID], deck: [V.c1, V.c2, V.c3, V.c4, V.c5, CROC] });
    play(g, ID);
    expect(canPick(g, g.find('p1', 'deck', CROC))).toBe(false);
  });
});
