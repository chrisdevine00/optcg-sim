/** OP01-042 Komurasaki. */
import { describe, expect, it } from 'vitest';
import { accept, dec, decline, don, none, pick, play } from './helpers.ts';
import { canPick, mk, mkOden, restedCard, V, WANO } from './helpers-op01g2.ts';

const ID = 'OP01-042';
const field = [restedCard(WANO.c1), restedCard(WANO.c3), restedCard(WANO.c7), restedCard(V.c1)];
const isRested = (g: ReturnType<typeof mk>, c: string) =>
  g.card(g.find('p1', 'characters', c)).rested;

describe('OP01-042 Komurasaki', () => {
  it('[On Play] (3): with [Kouzuki Oden] as Leader, sets up to 1 {Land of Wano} Character with cost 3 or less as active', () => {
    const g = mkOden({ hand: [ID], characters: field });
    play(g, ID);
    accept(g);
    expect(canPick(g, g.find('p1', 'characters', WANO.c1))).toBe(true);
    expect(canPick(g, g.find('p1', 'characters', WANO.c3))).toBe(true); // cost 3: the boundary
    expect(canPick(g, g.find('p1', 'characters', WANO.c7))).toBe(false); // cost 7
    expect(canPick(g, g.find('p1', 'characters', V.c1))).toBe(false); // not {Land of Wano}
    pick(g, [g.find('p1', 'characters', WANO.c3)]);
    expect(isRested(g, WANO.c3)).toBe(false);
    expect(isRested(g, WANO.c1)).toBe(true);
    expect(don(g, 'p1')).toMatchObject({ active: 2, rested: 4 }); // Komurasaki's cost 1 and the (3)
  });

  it('"up to 1": may choose nobody (the cost is still paid)', () => {
    const g = mkOden({ hand: [ID], characters: field });
    play(g, ID);
    accept(g);
    none(g);
    expect(isRested(g, WANO.c3)).toBe(true);
    expect(don(g, 'p1').rested).toBe(4);
  });

  it('the (3) cost may be declined: nothing is rested and nothing set active', () => {
    const g = mkOden({ hand: [ID], characters: field });
    play(g, ID);
    decline(g);
    expect(don(g, 'p1')).toMatchObject({ active: 5, rested: 1 });
    expect(isRested(g, WANO.c3)).toBe(true);
  });

  it('QA-OP01 Q30: with another Leader the cost may be paid, for nothing', () => {
    const g = mk({ hand: [ID], characters: field });
    play(g, ID);
    accept(g);
    expect(dec(g)?.kind).toBe('main');
    expect(don(g, 'p1').rested).toBe(4);
    expect(isRested(g, WANO.c3)).toBe(true);
  });

  it('is not asked when fewer than 3 DON!! cards are active', () => {
    const g = mkOden({ hand: [ID], characters: field, costArea: { active: 3, rested: 0 } });
    play(g, ID);
    // Komurasaki costs 1, leaving 2 active: the (3) cost cannot be paid.
    if (dec(g)?.kind === 'optional') {
      expect(g.legal().some((a) => a.type === 'optional' && a.accept)).toBe(false);
    } else {
      expect(dec(g)?.kind).toBe('main');
    }
    expect(isRested(g, WANO.c3)).toBe(true);
  });
});
