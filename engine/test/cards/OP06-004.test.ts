/** OP06-004 Baron Omatsuri. */
import { describe, expect, it } from 'vitest';
import { dec, expectDecision, hand, none, pick, play, V } from './helpers.ts';
import { canPick, mk } from './helpers-a09g1.ts';

const ID = 'OP06-004';
const LILY = 'OP06-015';

describe('OP06-004 Baron Omatsuri', () => {
  it('[On Play]: play up to 1 [Lily Carnation] from your hand', () => {
    const g = mk({ hand: [ID, LILY, V.c1] });
    play(g, ID);
    expectDecision(g, 'choose', 'p1');
    pick(g, [g.find('p1', 'hand', LILY)]);
    expect(
      g
        .zone('p1', 'characters')
        .map((c) => c.card)
        .sort(),
    ).toEqual([ID, LILY].sort());
    expect(hand(g, 'p1')).toEqual([V.c1]);
  });

  it('only a card named [Lily Carnation] is offered', () => {
    const g = mk({ hand: [ID, LILY, V.c1] });
    play(g, ID);
    expect(canPick(g, g.find('p1', 'hand', LILY))).toBe(true);
    expect(canPick(g, g.find('p1', 'hand', V.c1))).toBe(false);
  });

  it('"up to 1": may decline', () => {
    const g = mk({ hand: [ID, LILY] });
    play(g, ID);
    none(g);
    expect(hand(g, 'p1')).toEqual([LILY]);
  });

  it('with no [Lily Carnation] in hand nothing happens and play goes on', () => {
    const g = mk({ hand: [ID, V.c1] });
    play(g, ID);
    if (dec(g)?.kind === 'choose') none(g);
    expectDecision(g, 'main', 'p1');
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([ID]);
  });

  it('plays only 1 Lily even with two in hand', () => {
    const g = mk({ hand: [ID, LILY, LILY] });
    play(g, ID);
    pick(g, [g.find('p1', 'hand', LILY, 0)]);
    expect(hand(g, 'p1')).toEqual([LILY]);
  });
});
