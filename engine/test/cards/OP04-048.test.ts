/** OP04-048 Sasaki. */
import { describe, expect, it } from 'vitest';
import { projectEvents, queries } from '@optcg/engine';
import { dec, game, hand, PLAIN_BLUE, PLAIN_PURPLE, payDon, play, times, V } from './helpers.ts';

const ID = 'OP04-048';
const mk = (others: string[], deck = 10) =>
  game(
    {
      leader: PLAIN_BLUE,
      hand: [ID, ...others],
      deck: times(deck, V.c7),
      costArea: { active: 3, rested: 0 },
    },
    { leader: PLAIN_PURPLE },
  );

describe('OP04-048 Sasaki', () => {
  it('[On Play]: the hand goes into the deck, the deck is shuffled, and as many cards are drawn', () => {
    const g = mk([V.c1, V.c2, V.c3, V.c4]);
    const before = g.events.length;
    play(g, ID);
    payDon(g);
    expect(dec(g)).toMatchObject({ kind: 'main', player: 'p1' });
    expect(g.zone('p1', 'hand')).toHaveLength(4);
    expect(g.zone('p1', 'deck')).toHaveLength(10);
    const ev = g.events.slice(before);
    const into = ev.filter((e) => e.type === 'CardMoved' && e.from === 'hand' && e.to === 'deck');
    expect(into).toHaveLength(4);
    const shuffled = ev.findIndex((e) => e.type === 'Shuffled' && e.player === 'p1');
    const lastIn = ev.lastIndexOf(into[3]!);
    const firstDraw = ev.findIndex(
      (e) => e.type === 'CardMoved' && e.from === 'deck' && e.to === 'hand',
    );
    expect(shuffled).toBeGreaterThan(lastIn);
    expect(firstDraw).toBeGreaterThan(shuffled);
  });

  it('the returned cards are not shown to the opponent', () => {
    const g = mk([V.c1, V.c2]);
    const before = g.events.length;
    play(g, ID);
    payDon(g);
    const seen = projectEvents(g.events.slice(before), 'p2').filter(
      (e) => e.type === 'CardMoved' && e.from === 'hand' && e.to === 'deck',
    );
    expect(seen).toHaveLength(2);
    expect(seen.every((e) => e.card === undefined)).toBe(true);
  });

  it('with an empty hand the deck is still shuffled and nothing is drawn (audit R15)', () => {
    const g = mk([]);
    const before = g.events.length;
    play(g, ID);
    payDon(g);
    expect(hand(g, 'p1')).toEqual([]);
    expect(g.zone('p1', 'deck')).toHaveLength(10);
    expect(g.events.slice(before).some((e) => e.type === 'Shuffled' && e.player === 'p1')).toBe(
      true,
    );
  });

  it('draws the number returned, not the hand size after: one card returned, one drawn', () => {
    const g = mk([V.c1]);
    play(g, ID);
    payDon(g);
    expect(g.zone('p1', 'hand')).toHaveLength(1);
    expect(g.zone('p1', 'deck')).toHaveLength(10);
  });

  it('from an empty deck the returned cards are drawn back, and the empty deck loses (CR 9-2-1-2)', () => {
    const g = mk([V.c1, V.c2, V.c3], 0);
    play(g, ID);
    payDon(g);
    expect(g.zone('p1', 'hand')).toHaveLength(3);
    expect(g.zone('p1', 'deck')).toHaveLength(0);
    expect(queries.result(g.state)).toMatchObject({ winner: 'p2' });
  });
});
