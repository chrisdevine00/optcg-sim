/** OP04-053 Page One. */
import { describe, expect, it } from 'vitest';
import { BLUE, expectDecision, hand, pick, play, V } from './helpers.ts';
import { withAbilities, type Ability } from '../../src/testing.ts';
import { counterStep, damageWith, EVENT_2, ids, mk, WS_LEADER } from './helpers-op04g3.ts';

const ID = 'OP04-053';
/** [Counter] Your Leader gains +3000 power during this battle (cost 1). */
const COUNTER_EVENT = 'OP12-038';
const start = (don: number, hand: string[] = [EVENT_2, V.c1]) => {
  const g = mk({ leader: WS_LEADER, characters: [{ card: ID, don }], hand }, undefined, 5);
  g.state = withAbilities(g.state, EVENT_2, [
    { id: 'm', kind: 'activate', when: 'main', effect: [{ do: { draw: 0 } }] } as Ability,
  ]);
  return g;
};

describe('OP04-053 Page One', () => {
  it('[DON!! x1] [Once Per Turn] when you activate an Event: draw 1, then place 1 card from your hand at the bottom of your deck', () => {
    const g = start(1);
    play(g, EVENT_2);
    expectDecision(g, 'choose', 'p1');
    pick(g, [g.find('p1', 'hand', V.c1)]);
    // Drew BLUE (hand: V.c1, BLUE), then placed V.c1 at the bottom.
    expect(hand(g, 'p1')).toEqual([BLUE]);
    expect(g.zone('p1', 'deck').at(-1)!.card).toBe(V.c1);
    expect(g.zone('p1', 'deck')).toHaveLength(10);
  });

  it('the drawn card may be the one placed at the bottom', () => {
    const g = start(1);
    play(g, EVENT_2);
    pick(g, [g.find('p1', 'hand', BLUE)]);
    expect(hand(g, 'p1')).toEqual([V.c1]);
  });

  it('does nothing without a DON!! given', () => {
    const g = start(0);
    play(g, EVENT_2);
    expect(hand(g, 'p1')).toEqual([V.c1]);
    expect(g.zone('p1', 'deck')).toHaveLength(10 - 0);
  });

  it('[Once Per Turn]: a second Event the same turn draws nothing more', () => {
    const g = start(1, [EVENT_2, EVENT_2, V.c1]);
    play(g, EVENT_2);
    pick(g, [g.find('p1', 'hand', V.c1)]);
    const before = hand(g, 'p1').length;
    play(g, EVENT_2);
    expect(hand(g, 'p1')).toHaveLength(before - 1);
    expectDecision(g, 'main', 'p1');
  });

  it("fires on the opponent's turn too when you activate a [Counter] Event", () => {
    const g = counterStep({
      leader: WS_LEADER,
      characters: [{ card: ID, don: 1 }],
      hand: [COUNTER_EVENT],
      costArea: { active: 5, rested: 0 },
    });
    g.act({ type: 'activate', card: g.find('p1', 'hand', COUNTER_EVENT), ability: 'counter' });
    expectDecision(g, 'choose', 'p1');
    pick(g, [g.find('p1', 'hand', BLUE)]);
    expect(ids(g, 'p1', 'hand')).toEqual([]);
  });

  it("Q35: an Event's [Trigger] is not an Event activation: Page One does not fire", () => {
    const g = damageWith(EVENT_2, {
      leader: WS_LEADER,
      characters: [{ card: ID, don: 1 }],
      costArea: { active: 5, rested: 0 },
    });
    g.state = withAbilities(g.state, EVENT_2, [
      { id: 't', kind: 'trigger', effect: [{ do: { draw: 0 } }] } as Ability,
    ]);
    g.act({ type: 'trigger', activate: true });
    expectDecision(g, 'main', 'p2');
    expect(ids(g, 'p1', 'hand')).toEqual([]);
    expect(g.zone('p1', 'deck')).toHaveLength(10);
  });
});
