/** OP02-057 Bartholomew Kuma. */
import { describe, expect, it } from 'vitest';
import { dec, expectDecision, hand, none, option, pick, play, V } from './helpers.ts';
import { drainOrders } from './helpers-rgl-penel.ts';
import { canPick, mk, RED } from './helpers-op08g2.ts';

const ID = 'OP02-057';
const WEEVIL = 'ST03-002'; // {The Seven Warlords of the Sea}
const MIHAWK = 'OP02-055'; // {The Seven Warlords of the Sea}
const finish = (g: ReturnType<typeof mk>) => {
  if (dec(g)?.kind === 'choose') option(g, 'top');
  drainOrders(g);
};

describe('OP02-057 Bartholomew Kuma', () => {
  it('[On Play]: looks at 2, reveals up to 1 {The Seven Warlords of the Sea} card to the hand', () => {
    const g = mk(RED, { hand: [ID], deck: [V.c1, WEEVIL, MIHAWK, V.c2] });
    play(g, ID);
    expectDecision(g, 'choose', 'p1');
    expect(canPick(g, g.find('p1', 'deck', WEEVIL))).toBe(true);
    expect(canPick(g, g.find('p1', 'deck', V.c1))).toBe(false);
    expect(canPick(g, g.find('p1', 'deck', MIHAWK))).toBe(false); // third card, not looked at
    pick(g, [g.find('p1', 'deck', WEEVIL)]);
    expect(hand(g, 'p1')).toEqual([WEEVIL]);
    expect(g.eventsOfType('CardRevealed').at(-1)!.card).toBe(WEEVIL);
    finish(g);
    expect(g.zone('p1', 'deck')).toHaveLength(3);
  });

  it('"up to 1": may take nothing; both cards go back on the top or bottom', () => {
    const g = mk(RED, { hand: [ID], deck: [WEEVIL, MIHAWK, V.c1, V.c2] });
    play(g, ID);
    none(g);
    option(g, 'bottom');
    drainOrders(g);
    expect(hand(g, 'p1')).toEqual([]);
    expect(
      g
        .zone('p1', 'deck')
        .slice(0, 2)
        .map((c) => c.card),
    ).toEqual([V.c1, V.c2]);
  });

  it('takes at most 1 card although both match', () => {
    const g = mk(RED, { hand: [ID], deck: [WEEVIL, MIHAWK, V.c1] });
    play(g, ID);
    pick(g, [g.find('p1', 'deck', MIHAWK)]);
    finish(g);
    expect(hand(g, 'p1')).toEqual([MIHAWK]);
    expect(g.zone('p1', 'deck')).toHaveLength(2);
  });

  it('with no match in the top 2 the cards are still placed', () => {
    const g = mk(RED, { hand: [ID], deck: [V.c1, V.c2, WEEVIL] });
    play(g, ID);
    none(g);
    finish(g);
    expect(hand(g, 'p1')).toEqual([]);
    expect(g.zone('p1', 'deck')).toHaveLength(3);
  });
});
