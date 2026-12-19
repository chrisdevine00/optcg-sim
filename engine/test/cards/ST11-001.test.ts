/** ST11-001 Uta (Leader). */
import { describe, expect, it } from 'vitest';
import { dec, expectDecision, hand, none, passBlock, pick, V } from './helpers.ts';
import { attackLeader, mk, UTA } from './helpers-st1011g1.ts';

const FILM = 'ST11-002'; // {FILM}
const orderAll = (g: ReturnType<typeof mk>) => {
  while (dec(g)?.kind === 'order') g.act(g.legal().find((a) => a.type === 'order')!);
};
const deckOf = (g: ReturnType<typeof mk>) => g.zone('p1', 'deck').map((c) => c.card);
const attack = (deck: string[], don = 1) => {
  const g = mk({ leader: { card: UTA, don }, deck });
  attackLeader(g, g.leader('p1'));
  return g;
};

describe('ST11-001 Uta', () => {
  it('[DON!! x1] [When Attacking]: reveals the top card and adds a {FILM} card to your hand', () => {
    const g = attack([FILM, V.c1, V.c2]);
    expectDecision(g, 'choose', 'p1');
    pick(g, [g.find('p1', 'deck', FILM)]);
    expect(hand(g, 'p1')).toEqual([FILM]);
    // The card shown to both players.
    expect(g.eventsOfType('CardRevealed').length).toBeGreaterThan(0);
  });

  it('QA-ST11 Q1: when the {FILM} card is added, nothing goes to the bottom of the deck', () => {
    const g = attack([FILM, V.c1, V.c2]);
    pick(g, [g.find('p1', 'deck', FILM)]);
    orderAll(g);
    expect(deckOf(g)).toEqual([V.c1, V.c2]);
  });

  it('a card that is not {FILM} goes to the bottom of the deck', () => {
    const g = attack([V.c1, V.c2, V.c3]);
    if (dec(g)?.kind === 'choose') none(g);
    orderAll(g);
    expect(hand(g, 'p1')).toEqual([]);
    expect(deckOf(g)[0]).toBe(V.c2);
    expect(deckOf(g).at(-1)).toBe(V.c1);
  });

  it('R5: "up to 1": a {FILM} card may be left, and it then goes to the bottom', () => {
    const g = attack([FILM, V.c2, V.c3]);
    none(g);
    orderAll(g);
    expect(hand(g, 'p1')).toEqual([]);
    expect(deckOf(g).at(-1)).toBe(FILM);
    expect(deckOf(g)[0]).toBe(V.c2);
  });

  it('without a DON!! given to the Leader nothing happens', () => {
    const g = attack([FILM, V.c1], 0);
    expect(dec(g)?.kind).toBe('block');
    passBlock(g);
    expect(deckOf(g)[0]).toBe(FILM);
  });
});
