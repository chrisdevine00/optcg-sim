/** EB01-024 Hamlet. */
import { describe, expect, it } from 'vitest';
import { times, V } from './helpers.ts';
import { mk, SMILE } from './helpers-eb01g1.ts';

const ID = 'EB01-024';

describe('EB01-024 Hamlet', () => {
  const start = (handSize: number, p2: object = {}) =>
    mk({ characters: [ID, SMILE.c3, V.c1], hand: times(handSize, V.c2) }, p2);
  const pw = (g: ReturnType<typeof start>, card: string) =>
    g.power(g.find('p1', 'characters', card));

  it('with 4 or less cards in hand, all {SMILE} Characters gain +1000 (Hamlet included: QA-EB01 EB01-024)', () => {
    const g = start(4);
    expect(pw(g, ID)).toBe(5000);
    expect(pw(g, SMILE.c3)).toBe(6000);
  });

  it('boundary: with 5 cards in hand there is no bonus', () => {
    const g = start(5);
    expect(pw(g, ID)).toBe(4000);
    expect(pw(g, SMILE.c3)).toBe(5000);
  });

  it('a Character that is not {SMILE} gets nothing', () => {
    const g = start(0);
    expect(pw(g, V.c1)).toBe(3000);
    expect(pw(g, SMILE.c3)).toBe(6000);
  });

  it("the opponent's {SMILE} Characters get nothing", () => {
    const g = start(2, { characters: [SMILE.c3] });
    expect(g.power(g.find('p2', 'characters', SMILE.c3))).toBe(5000);
  });

  it('the bonus follows the hand size live: 5 cards after playing nothing, 4 once a card is gone', () => {
    const g = start(5);
    expect(pw(g, ID)).toBe(4000);
    g.act({ type: 'playCard', card: g.find('p1', 'hand', V.c2) });
    expect(pw(g, ID)).toBe(5000);
  });
});
