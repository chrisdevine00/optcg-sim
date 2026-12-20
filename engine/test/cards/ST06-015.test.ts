/** ST06-015 Great Eruption. QA-ST06 Q5 and Q6. */
import { describe, expect, it } from 'vitest';
import { acceptTrigger, canPick, mk, trigGame, V } from './helpers-st0109g4.ts';
import { dec, hand, none, pick, play, trash } from './helpers.ts';

const ID = 'ST06-015';
const start = () => mk({ hand: [ID], deck: [V.c4, V.c5] }, { characters: [V.c6, V.c2] });
const cost = (g: ReturnType<typeof start>, card: string) =>
  g.card(g.find('p2', 'characters', card)).cost;

describe('ST06-015 Great Eruption', () => {
  it('[Main] draw 1, then up to 1 opposing Character gets -2 cost this turn', () => {
    const g = start();
    play(g, ID);
    expect(hand(g, 'p1')).toEqual([V.c4]);
    pick(g, [g.find('p2', 'characters', V.c6)]);
    expect(cost(g, V.c6)).toBe(4);
    expect(cost(g, V.c2)).toBe(2);
  });

  it('Q6: the target is chosen after the draw (the card is already in hand)', () => {
    const g = start();
    play(g, ID);
    expect(dec(g)?.kind).toBe('choose');
    expect(hand(g, 'p1')).toEqual([V.c4]);
    expect(canPick(g, g.find('p2', 'characters', V.c2))).toBe(true);
  });

  it('"up to 1": may choose nobody (the card is still drawn)', () => {
    const g = start();
    play(g, ID);
    none(g);
    expect(hand(g, 'p1')).toEqual([V.c4]);
    expect(cost(g, V.c6)).toBe(6);
  });

  it('[Trigger] your opponent chooses 1 card from their hand and trashes it', () => {
    const g = trigGame(ID, {}, { hand: [V.c2, V.c3] });
    acceptTrigger(g);
    expect(dec(g)?.player).toBe('p2');
    pick(g, [g.find('p2', 'hand', V.c3)]);
    expect(hand(g, 'p2')).toEqual([V.c2]);
    expect(trash(g, 'p2')).toEqual([V.c3]);
  });

  it('Q5: with an empty opposing hand the [Trigger] may be activated and nothing happens', () => {
    const g = trigGame(ID, {}, { hand: [] });
    acceptTrigger(g);
    expect(dec(g)?.kind).not.toBe('choose');
    expect(hand(g, 'p2')).toEqual([]);
    expect(trash(g, 'p2')).toEqual([]);
  });
});
