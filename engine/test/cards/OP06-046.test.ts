/** OP06-046 Sakazuki. */
import { describe, expect, it } from 'vitest';
import { expectDecision, none, pick, play, V } from './helpers.ts';
import { canPick, mk } from './helpers-op06g2.ts';

const ID = 'OP06-046';

describe('OP06-046 Sakazuki', () => {
  it("[On Play] places up to 1 Character with a cost of 2 or less, yours or the opponent's, at the bottom of the owner's deck", () => {
    const g = mk({ hand: [ID], characters: [V.c2] }, { characters: [V.c1, V.c3] });
    play(g, ID);
    expectDecision(g, 'choose', 'p1');
    expect(canPick(g, g.find('p2', 'characters', V.c3))).toBe(false);
    // Sakazuki herself is cost 5: not a candidate. The other candidates are the cost 1 and cost 2.
    expect(g.legal().filter((a) => a.type === 'pick')).toHaveLength(2);
    pick(g, [g.find('p2', 'characters', V.c1)]);
    expect(g.zone('p2', 'deck').at(-1)!.card).toBe(V.c1);
    expect(g.zone('p2', 'characters').map((c) => c.card)).toEqual([V.c3]);
  });

  it('can place your own Character at the bottom of your deck', () => {
    const g = mk({ hand: [ID], characters: [V.c2] }, { characters: [V.c3] });
    play(g, ID);
    pick(g, [g.find('p1', 'characters', V.c2)]);
    expect(g.zone('p1', 'deck').at(-1)!.card).toBe(V.c2);
  });

  it('"up to 1": may place nothing', () => {
    const g = mk({ hand: [ID] }, { characters: [V.c1] });
    play(g, ID);
    none(g);
    expect(g.zone('p2', 'characters')).toHaveLength(1);
  });

  it('with no Character of cost 2 or less nothing happens', () => {
    const g = mk({ hand: [ID] }, { characters: [V.c3, V.c4] });
    play(g, ID);
    expectDecision(g, 'main', 'p1');
    expect(g.zone('p2', 'characters')).toHaveLength(2);
  });
});
