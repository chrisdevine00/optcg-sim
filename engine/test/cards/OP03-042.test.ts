/** OP03-042 Usopp's Pirate Crew. */
import { describe, expect, it } from 'vitest';
import { BLUE, expectDecision, hand, none, pick, play, trash } from './helpers.ts';
import { canPick, mk, noneIfAsked } from './helpers-op03g3.ts';

const ID = 'OP03-042';
const USOPP = 'EB02-022'; // blue [Usopp]
const GREEN_USOPP = 'OP02-028';
const RED_USOPP = 'OP01-004';

describe("OP03-042 Usopp's Pirate Crew", () => {
  it('[On Play] adds up to 1 blue [Usopp] from your trash to your hand', () => {
    const g = mk({ hand: [ID], trash: [USOPP, BLUE] });
    play(g, ID);
    expectDecision(g, 'choose', 'p1');
    pick(g, [g.find('p1', 'trash', USOPP)]);
    expect(hand(g, 'p1')).toEqual([USOPP]);
    expect(trash(g, 'p1')).toEqual([BLUE]);
  });

  it('only a BLUE card named [Usopp] qualifies (other colors and other names do not)', () => {
    const g = mk({ hand: [ID], trash: [GREEN_USOPP, RED_USOPP, BLUE, USOPP] });
    play(g, ID);
    expect(canPick(g, g.find('p1', 'trash', USOPP))).toBe(true);
    expect(canPick(g, g.find('p1', 'trash', GREEN_USOPP))).toBe(false);
    expect(canPick(g, g.find('p1', 'trash', RED_USOPP))).toBe(false);
    expect(canPick(g, g.find('p1', 'trash', BLUE))).toBe(false);
  });

  it('"up to 1": may add nothing', () => {
    const g = mk({ hand: [ID], trash: [USOPP] });
    play(g, ID);
    none(g);
    expect(hand(g, 'p1')).toEqual([]);
    expect(trash(g, 'p1')).toEqual([USOPP]);
  });

  it('with no blue [Usopp] in the trash nothing is added', () => {
    const g = mk({ hand: [ID], trash: [GREEN_USOPP, BLUE] });
    play(g, ID);
    noneIfAsked(g);
    expect(hand(g, 'p1')).toEqual([]);
    expectDecision(g, 'main', 'p1');
  });
});
