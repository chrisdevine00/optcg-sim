/** ST05-014 Buena Festa. */
import { describe, expect, it } from 'vitest';
import { canPick, finishOrder, hand, mk, none, pick, play, V } from './helpers-st0109g3.ts';

const ID = 'ST05-014';
const FILM = 'ST05-007';
const deck = () => [V.c1, FILM, ID, V.c2, V.c3, V.c4, V.c5];

describe('ST05-014 Buena Festa', () => {
  it('[On Play] looks at 5, reveals up to 1 {FILM} card and adds it to your hand, the rest at the bottom', () => {
    const g = mk({ hand: [ID], deck: deck() });
    play(g, ID);
    expect(canPick(g, g.find('p1', 'deck', FILM))).toBe(true);
    pick(g, [g.find('p1', 'deck', FILM)]);
    finishOrder(g);
    expect(hand(g, 'p1')).toEqual([FILM]);
    expect(g.zone('p1', 'deck')).toHaveLength(6);
    expect(g.zone('p1', 'deck')[0]!.card).toBe(V.c4);
  });

  it('a card named [Buena Festa] and a non-{FILM} card cannot be chosen', () => {
    const g = mk({ hand: [ID], deck: [ID, V.c1, V.c2, V.c3, V.c4, FILM] });
    play(g, ID);
    expect(canPick(g, g.find('p1', 'deck', ID))).toBe(false);
    expect(canPick(g, g.find('p1', 'deck', V.c1))).toBe(false);
  });

  it('only the top 5 are seen: a {FILM} card 6th from the top is not offered', () => {
    const g = mk({ hand: [ID], deck: [V.c1, V.c2, V.c3, V.c4, V.c5, FILM] });
    play(g, ID);
    expect(g.legal().some((a) => a.type === 'pick')).toBe(false);
  });

  it('"up to 1": may add nothing, all 5 go to the bottom', () => {
    const g = mk({ hand: [ID], deck: deck() });
    play(g, ID);
    none(g);
    finishOrder(g);
    expect(hand(g, 'p1')).toEqual([]);
    expect(g.zone('p1', 'deck')).toHaveLength(7);
    expect(g.zone('p1', 'deck')[0]!.card).toBe(V.c4);
  });
});
