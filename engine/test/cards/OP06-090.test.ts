/** OP06-090 Dr. Hogback. */
import { describe, expect, it } from 'vitest';
import { accept, decline, dec, pick, play, none, V, expectDecision } from './helpers.ts';
import { CERBERUS, LOLA, mk, names, orderAll } from './helpers-op06g4.ts';

const ID = 'OP06-090';
const board = () => mk({ hand: [ID], trash: [CERBERUS, LOLA, V.c1, V.c2] });

describe('OP06-090 Dr. Hogback', () => {
  it('[On Play] returns 2 trash cards to the deck bottom (your order), then adds up to 1 {Thriller Bark Pirates} card from the trash to hand', () => {
    const g = board();
    play(g, ID);
    accept(g);
    pick(g, [g.find('p1', 'trash', V.c1), g.find('p1', 'trash', V.c2)]);
    orderAll(g);
    // The two returned cards are the last two of the deck.
    expect(names(g, 'p1', 'deck').slice(-2).sort()).toEqual([V.c1, V.c2].sort());
    pick(g, [g.find('p1', 'trash', LOLA)]);
    expect(names(g, 'p1', 'hand')).toEqual([LOLA]);
    expect(names(g, 'p1', 'trash').sort()).toEqual([CERBERUS].sort());
  });

  it('the cost may be paid with {Thriller Bark Pirates} cards, and the choice of what to add follows', () => {
    const g = board();
    play(g, ID);
    accept(g);
    pick(g, [g.find('p1', 'trash', CERBERUS), g.find('p1', 'trash', V.c1)]);
    orderAll(g);
    pick(g, [g.find('p1', 'trash', LOLA)]);
    expect(names(g, 'p1', 'hand')).toEqual([LOLA]);
  });

  it('cannot add another [Dr. Hogback] (a card other than [Dr. Hogback])', () => {
    const g = mk({ hand: [ID], trash: [ID, V.c1, V.c2] });
    play(g, ID);
    accept(g);
    pick(g, [g.find('p1', 'trash', V.c1), g.find('p1', 'trash', V.c2)]);
    orderAll(g);
    // The only {Thriller Bark Pirates} card left is the other Hogback: not a candidate.
    expectDecision(g, 'main');
    expect(names(g, 'p1', 'hand')).toEqual([]);
    expect(names(g, 'p1', 'trash')).toEqual([ID]);
  });

  it('"up to 1": the add may be declined after the cost is paid', () => {
    const g = board();
    play(g, ID);
    accept(g);
    pick(g, [g.find('p1', 'trash', V.c1), g.find('p1', 'trash', V.c2)]);
    orderAll(g);
    none(g);
    expect(names(g, 'p1', 'hand')).toEqual([]);
    expect(g.zone('p1', 'deck').length).toBe(12);
  });

  it('the cost may be declined: nothing moves', () => {
    const g = board();
    play(g, ID);
    decline(g);
    expect(names(g, 'p1', 'trash')).toHaveLength(4);
    expect(names(g, 'p1', 'hand')).toEqual([]);
  });

  it('cannot be paid with fewer than 2 cards in the trash: the ability is not offered', () => {
    const g = mk({ hand: [ID], trash: [LOLA] });
    play(g, ID);
    expect(dec(g)?.kind).not.toBe('optional');
    expectDecision(g, 'main');
    expect(names(g, 'p1', 'trash')).toEqual([LOLA]);
  });
});
