/** OP03-062 Kokoro. */
import { describe, expect, it } from 'vitest';
import { BLUE, expectDecision, hand, none, pick, play } from './helpers.ts';
import { canPick, finishOrderAll, mk } from './helpers-op03g3.ts';

const ID = 'OP03-062';
const WS_A = 'OP03-065'; // {Water Seven}, [Blocker]
const WS_B = 'OP03-069'; // {Impel Down}: not Water Seven
const deck = () => [BLUE, WS_A, BLUE, BLUE, BLUE, WS_B, 'OP02-084'];

describe('OP03-062 Kokoro', () => {
  it('[On Play] looks at 5, reveals up to 1 {Water Seven} card and adds it to your hand, the rest at the bottom', () => {
    const g = mk({ hand: [ID], deck: deck() });
    play(g, ID);
    expectDecision(g, 'choose', 'p1');
    expect(canPick(g, g.find('p1', 'deck', WS_A))).toBe(true);
    pick(g, [g.find('p1', 'deck', WS_A)]);
    finishOrderAll(g);
    expect(hand(g, 'p1')).toEqual([WS_A]);
    expect(g.zone('p1', 'deck')).toHaveLength(6);
    // the 4 looked-at cards went under the 2 unseen ones
    expect(g.zone('p1', 'deck')[0]!.card).toBe(WS_B);
  });

  it('a card named [Kokoro] is not a candidate; nor is a card of another type', () => {
    const g = mk({ hand: [ID], deck: [ID, WS_B, BLUE, BLUE, BLUE, BLUE] });
    play(g, ID);
    expect(canPick(g, g.find('p1', 'deck', ID))).toBe(false);
    expect(canPick(g, g.find('p1', 'deck', WS_B))).toBe(false);
  });

  it('"up to 1": may add nothing, all 5 go to the bottom', () => {
    const g = mk({ hand: [ID], deck: deck() });
    play(g, ID);
    none(g);
    finishOrderAll(g);
    expect(hand(g, 'p1')).toEqual([]);
    expect(g.zone('p1', 'deck')).toHaveLength(7);
    expect(g.zone('p1', 'deck')[0]!.card).toBe(WS_B);
  });
});
