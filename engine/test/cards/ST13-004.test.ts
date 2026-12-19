/** ST13-004 Edward.Newgate (Character, cost 6). */
import { describe, expect, it } from 'vitest';
import { project, type ProjectedView } from '@optcg/engine';
import { dec, mk, play, V } from './helpers-a09g4.ts';
import type { TestGame } from '../fixtures/index.ts';

const ID = 'ST13-004';
const up = (card: string) => ({ card, faceUp: true });
const start = (life: (string | { card: string; faceUp: boolean })[], deck = [V.c6, V.c7]) =>
  mk({ hand: [ID], life, deck, costArea: { active: 6, rested: 0 } }, {});
const faces = (g: TestGame) => g.zone('p1', 'life').map((c) => [c.card, c.faceUp]);

describe('ST13-004 Edward.Newgate [On Play]', () => {
  it('adds the deck top to Life, then 1 Life card of your choice goes on top of the deck and the rest are ordered', () => {
    const g = start([V.c1, V.c2]);
    play(g, ID);
    // V.c6 is now the top Life card: 3 cards are looked at, by p1 only.
    expect(g.life('p1')).toBe(3);
    expect((project(g.state, 'p2') as unknown as ProjectedView).looking).toEqual([]);
    expect(dec(g)?.kind).toBe('choose');
    g.act({ type: 'pick', choice: g.find('p1', 'life', V.c1) });
    expect(g.zone('p1', 'deck')[0]).toMatchObject({ card: V.c1, faceUp: false });
    g.act({ type: 'order', first: g.find('p1', 'life', V.c2) });
    expect(faces(g)).toEqual([
      [V.c2, false],
      [V.c6, false],
    ]);
    expect(dec(g)?.kind).toBe('main');
  });

  it('QA-ST13 Q8: a face-up Life card placed on the deck goes face-down', () => {
    const g = start([up(V.c1), V.c2]);
    play(g, ID);
    g.act({ type: 'pick', choice: g.find('p1', 'life', V.c1) });
    expect(g.zone('p1', 'deck')[0]).toMatchObject({ card: V.c1, faceUp: false });
  });

  it('QA-ST13 Q7: the cards placed back keep their face states', () => {
    const g = start([up(V.c1), V.c2, up(V.c3)]);
    play(g, ID);
    g.act({ type: 'pick', choice: g.find('p1', 'life', V.c2) });
    g.act({ type: 'order', first: g.find('p1', 'life', V.c3) });
    g.act({ type: 'order', first: g.find('p1', 'life', V.c6) });
    expect(faces(g)).toEqual([
      [V.c3, true],
      [V.c6, false],
      [V.c1, true],
    ]);
  });

  it('R11: with 0 Life the added card is the only one and goes back to the deck top', () => {
    const g = start([]);
    play(g, ID);
    expect(g.life('p1')).toBe(0);
    expect(g.zone('p1', 'deck')[0]!.card).toBe(V.c6);
    expect(dec(g)?.kind).toBe('main');
  });

  it('with an empty deck nothing is added; the look still places 1 Life card on the deck', () => {
    const g = start([V.c1], []);
    play(g, ID);
    expect(g.life('p1')).toBe(0);
    expect(g.zone('p1', 'deck').map((c) => c.card)).toEqual([V.c1]);
  });
});
