/** OP06-047 Charlotte Pudding. */
import { describe, expect, it } from 'vitest';
import { projectEvents } from '@optcg/engine';
import { dec, game, PLAIN_BLUE, PLAIN_PURPLE, payDon, play, PURPLE, V } from './helpers.ts';

const ID = 'OP06-047';
const mk = (p2Hand: string[]) =>
  game(
    { leader: PLAIN_BLUE, hand: [ID], costArea: { active: 4, rested: 0 } },
    { leader: PLAIN_PURPLE, hand: p2Hand, deck: Array.from({ length: 10 }, () => PURPLE) },
  );

describe('OP06-047 Charlotte Pudding', () => {
  it('[On Play]: the opponent shuffles their hand into their deck, unseen and unasked, then draws 5', () => {
    const g = mk([V.c1, V.c2, V.c3]);
    const before = g.events.length;
    play(g, ID);
    payDon(g);
    expect(dec(g)).toMatchObject({ kind: 'main', player: 'p1' });
    expect(g.zone('p2', 'hand')).toHaveLength(5);
    expect(g.zone('p2', 'deck')).toHaveLength(8);
    const seen = projectEvents(g.events.slice(before), 'p1');
    const intoDeck = seen.filter((e) => e.type === 'CardMoved' && e.to === 'deck');
    expect(intoDeck).toHaveLength(3);
    expect(intoDeck.every((e) => e.card === undefined)).toBe(true);
    expect(seen.some((e) => e.type === 'Shuffled' && e.player === 'p2')).toBe(true);
    // The opponent's own events name their cards.
    const own = projectEvents(g.events.slice(before), 'p2');
    expect(
      own
        .filter((e) => e.type === 'CardMoved' && e.to === 'deck')
        .map((e) => e.card)
        .sort(),
    ).toEqual([V.c1, V.c2, V.c3].sort());
  });

  it('with an empty hand the opponent still draws 5 (audit R9)', () => {
    const g = mk([]);
    play(g, ID);
    payDon(g);
    expect(g.zone('p2', 'hand')).toHaveLength(5);
    expect(g.zone('p2', 'deck')).toHaveLength(5);
  });

  it('your own hand is untouched', () => {
    const g = game(
      { leader: PLAIN_BLUE, hand: [ID, V.c1], costArea: { active: 4, rested: 0 } },
      { leader: PLAIN_PURPLE, hand: [V.c2] },
    );
    play(g, ID);
    payDon(g);
    expect(g.zone('p1', 'hand').map((c) => c.card)).toEqual([V.c1]);
  });
});
