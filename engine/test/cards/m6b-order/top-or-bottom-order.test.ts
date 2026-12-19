/**
 * Review m6b-OP-08 R3: "place 2 cards from your hand at the top or bottom of your deck in any
 * order" (OP08-050 Namule, OP11-054 Nami) gives the player the order after the end, hidden from
 * the other player. Before, the pair went in canonical id order, chosen by nobody. The order and
 * placement tests fail with the engine change reverted.
 */
import { describe, expect, it } from 'vitest';
import { project, projectEvents } from '../../../src/index.ts';
import { expectDecision, game, option, pick, play, PLAIN_BLUE, V } from '../helpers.ts';

type G = ReturnType<typeof game>;
const answer = (g: G, card: string) => {
  const a = g.legal().find((x) => x.type === 'order' && g.card(x.first).card === card);
  g.act(a!);
};

/** OP08-050: draws V.c4 and V.c5, then places V.c1 and V.c2 at `end`. */
const namule = (end: 'top' | 'bottom') => {
  const g = game(
    {
      leader: PLAIN_BLUE,
      hand: ['OP08-050', V.c1, V.c2],
      deck: [V.c4, V.c5, V.c6, V.c7],
      costArea: { active: 3, rested: 0 },
    },
    { leader: PLAIN_BLUE },
  );
  play(g, 'OP08-050');
  pick(g, [g.find('p1', 'hand', V.c1), g.find('p1', 'hand', V.c2)]);
  option(g, end);
  return g;
};
const deck = (g: G) => g.zone('p1', 'deck').map((c) => c.card);

describe('top or bottom of the deck, in any order (OP08-050)', () => {
  it('after the end, the player is asked the order, with both cards offered', () => {
    const d = expectDecision(namule('top'), 'order', 'p1');
    expect(d.options).toHaveLength(2);
  });

  it('top: the first named card is the top card, whichever it is', () => {
    const a = namule('top');
    answer(a, V.c1);
    expect(deck(a)).toEqual([V.c1, V.c2, V.c6, V.c7]);
    const b = namule('top');
    answer(b, V.c2);
    expect(deck(b)).toEqual([V.c2, V.c1, V.c6, V.c7]);
  });

  it('bottom: the first named card ends up above the second', () => {
    const a = namule('bottom');
    answer(a, V.c1);
    expect(deck(a)).toEqual([V.c6, V.c7, V.c1, V.c2]);
    const b = namule('bottom');
    answer(b, V.c2);
    expect(deck(b)).toEqual([V.c6, V.c7, V.c2, V.c1]);
  });

  it('p2 cannot learn the order: events and views are identical for both answers', () => {
    for (const end of ['top', 'bottom'] as const) {
      const a = namule(end);
      const b = namule(end);
      const fa = a.events.length;
      const fb = b.events.length;
      answer(a, V.c1);
      answer(b, V.c2);
      const seen = (g: G, from: number) =>
        JSON.stringify(projectEvents(g.events.slice(from), 'p2'));
      expect(seen(a, fa)).toBe(seen(b, fb));
      for (const c of [V.c1, V.c2]) expect(seen(a, fa)).not.toContain(c);
      expect(JSON.stringify(project(a.state, 'p2'))).toBe(JSON.stringify(project(b.state, 'p2')));
    }
    const mid = namule('top');
    expect(JSON.stringify(project(mid.state, 'p2').decision ?? null)).not.toContain(V.c1);
  });
});
