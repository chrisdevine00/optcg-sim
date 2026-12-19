/** OP02-063 Mr.1(Daz.Bonez). */
import { describe, expect, it } from 'vitest';
import { expectDecision, hand, none, pick, play, trash } from './helpers.ts';
import { canPick, mk, RED } from './helpers-op08g2.ts';

const ID = 'OP02-063';
const E1 = 'OP02-066'; // blue Event, cost 1
const E0 = 'OP02-068'; // blue Event, cost 0
const E2 = 'OP02-067'; // blue Event, cost 2
const GREEN_E1 = 'OP02-047'; // green Event, cost 1
const CHAR1 = 'OP02-060'; // blue Character, cost 1

describe('OP02-063 Mr.1(Daz.Bonez)', () => {
  it('[On Play]: adds a blue Event with a cost of exactly 1 from the trash to the hand (Q42)', () => {
    const g = mk(RED, { hand: [ID], trash: [E1, E0, E2, GREEN_E1, CHAR1] });
    play(g, ID);
    expectDecision(g, 'choose', 'p1');
    expect(canPick(g, g.find('p1', 'trash', E1))).toBe(true);
    expect(canPick(g, g.find('p1', 'trash', E0))).toBe(false); // cost 0
    expect(canPick(g, g.find('p1', 'trash', E2))).toBe(false); // cost 2
    expect(canPick(g, g.find('p1', 'trash', GREEN_E1))).toBe(false); // green
    expect(canPick(g, g.find('p1', 'trash', CHAR1))).toBe(false); // not an Event
    pick(g, [g.find('p1', 'trash', E1)]);
    expect(hand(g, 'p1')).toEqual([E1]);
    expect(trash(g, 'p1')).not.toContain(E1);
  });

  it('"up to 1": may add nothing', () => {
    const g = mk(RED, { hand: [ID], trash: [E1] });
    play(g, ID);
    none(g);
    expect(hand(g, 'p1')).toEqual([]);
  });

  it('with no valid card in the trash nothing is asked or added', () => {
    const g = mk(RED, { hand: [ID], trash: [E0, E2] });
    play(g, ID);
    expect(hand(g, 'p1')).toEqual([]);
    expectDecision(g, 'main', 'p1');
  });
});
