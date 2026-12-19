/** OP08-049 Speed Jil. */
import { describe, expect, it } from 'vitest';
import { dec, option, play } from './helpers.ts';
import { deckOf, idsOf, mk, optionIds, V, WB3, WB4, WB_EVENT } from './helpers-op08g3.ts';

const ID = 'OP08-049';
const start = (top: string) => mk({ hand: [ID], deck: deckOf([top, V.c2]) });
const rush = (g: ReturnType<typeof start>) => g.card(g.find('p1', 'characters', ID)).keywords;

describe('OP08-049 Speed Jil', () => {
  it('[On Play] reveals the top card; you choose top or bottom; a Whitebeard Pirates card gives [Rush]', () => {
    const g = start(WB4);
    play(g, ID);
    expect(g.eventsOfType('CardRevealed').some((e) => e.reason === 'effect')).toBe(true);
    expect(optionIds(g)).toEqual(['top', 'bottom']);
    option(g, 'bottom');
    expect(dec(g)?.kind).toBe('main');
    expect(rush(g)).toContain('Rush');
    const deck = idsOf(g, 'p1', 'deck');
    expect(deck[0]).toBe(V.c2);
    expect(deck.at(-1)).toBe(WB4);
    expect(deck).toHaveLength(12);
  });

  it('placing it on top keeps it there (and still gives [Rush])', () => {
    const g = start(WB4);
    play(g, ID);
    option(g, 'top');
    expect(idsOf(g, 'p1', 'deck')[0]).toBe(WB4);
    expect(rush(g)).toContain('Rush');
  });

  it('a type that merely includes "Whitebeard Pirates" counts, and so does an Event', () => {
    for (const top of [WB3, WB_EVENT]) {
      const g = start(top);
      play(g, ID);
      option(g, 'top');
      expect(rush(g)).toContain('Rush');
    }
  });

  it('a card of another type gives no [Rush] but is still placed', () => {
    const g = start(V.c3);
    play(g, ID);
    option(g, 'bottom');
    expect(rush(g)).not.toContain('Rush');
    expect(idsOf(g, 'p1', 'deck').at(-1)).toBe(V.c3);
    expect(idsOf(g, 'p1', 'deck')[0]).toBe(V.c2);
  });

  it('with [Rush] it can attack on the turn it is played', () => {
    const g = start(WB4);
    play(g, ID);
    option(g, 'top');
    const id = g.find('p1', 'characters', ID);
    expect(g.legal().some((a) => a.type === 'attack' && a.attacker === id)).toBe(true);
  });

  it('without [Rush] it cannot attack on the turn it is played', () => {
    const g = start(V.c3);
    play(g, ID);
    option(g, 'top');
    const id = g.find('p1', 'characters', ID);
    expect(g.legal().some((a) => a.type === 'attack' && a.attacker === id)).toBe(false);
  });
});
