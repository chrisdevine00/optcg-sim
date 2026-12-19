/** OP06-044 Gion. */
import { describe, expect, it } from 'vitest';
import {
  dec,
  endCounter,
  expectDecision,
  game,
  hand,
  passBlock,
  PLAIN_BLUE,
  pick,
  V,
} from './helpers.ts';
import { COUNTER_EVENT, RED_LEADER } from './helpers-op06g2.ts';

const ID = 'OP06-044';
const EV = COUNTER_EVENT;

/** p1 attacks p2's Leader with a Character; p2 is at the Counter Step holding `p2hand`. */
const start = (p2hand: string[], life: string[] = [V.c1, V.c1, V.c1]) => {
  const g = game(
    { leader: RED_LEADER, characters: [ID, V.c7] },
    { leader: PLAIN_BLUE, hand: p2hand, life, costArea: { active: 3, rested: 0 } },
  );
  g.act({ type: 'attack', attacker: g.find('p1', 'characters', V.c7), target: g.leader('p2') });
  passBlock(g);
  expectDecision(g, 'counter', 'p2');
  return g;
};
const counter = (g: ReturnType<typeof start>, nth = 0) =>
  g.act({ type: 'activate', card: g.find('p2', 'hand', EV, nth), ability: 'counter' });

describe('OP06-044 Gion', () => {
  it('when your opponent activates an Event, they place 1 card of their choice from their hand at the bottom of their deck', () => {
    const g = start([EV, V.c1, V.c2]);
    counter(g);
    const d = expectDecision(g, 'choose', 'p2');
    expect(d.player).toBe('p2');
    pick(g, [g.find('p2', 'hand', V.c2)]);
    expect(hand(g, 'p2')).toEqual([V.c1]);
    expect(g.zone('p2', 'deck').at(-1)!.card).toBe(V.c2);
  });

  it('is Once Per Turn: a second Event the same turn places nothing', () => {
    const g = start([EV, EV, V.c1, V.c2]);
    counter(g);
    pick(g, [g.find('p2', 'hand', V.c1)]);
    expectDecision(g, 'counter', 'p2');
    counter(g);
    expect(dec(g)?.kind).toBe('counter');
    expect(hand(g, 'p2').sort()).toEqual([V.c2].sort());
  });

  it('with an empty hand after the Event nothing is placed', () => {
    const g = start([EV]);
    counter(g);
    expect(dec(g)?.kind).toBe('counter');
    expect(g.zone('p2', 'deck')).toHaveLength(10);
  });

  it("Q20: an Event's [Trigger] activated during your turn does not count", () => {
    const g = game(
      { leader: RED_LEADER, characters: [ID, V.c7] },
      { leader: PLAIN_BLUE, hand: [V.c1, V.c2], life: ['OP06-040', V.c1, V.c1] },
    );
    g.act({ type: 'attack', attacker: g.find('p1', 'characters', V.c7), target: g.leader('p2') });
    passBlock(g);
    endCounter(g);
    expectDecision(g, 'trigger', 'p2');
    g.act({ type: 'trigger', activate: true });
    while (dec(g)?.kind === 'choose') g.act({ type: 'done' });
    expect(hand(g, 'p2').sort()).toEqual([V.c1, V.c2].sort());
  });

  it("does not fire on the opponent's turn or on your own Event", () => {
    const g = game(
      {
        leader: RED_LEADER,
        characters: [ID],
        hand: [EV, V.c1],
        costArea: { active: 2, rested: 0 },
      },
      { leader: PLAIN_BLUE, characters: [V.c7], hand: [V.c2] },
      { turn: 4, activePlayer: 'p2' },
    );
    g.act({ type: 'attack', attacker: g.find('p2', 'characters', V.c7), target: g.leader('p1') });
    passBlock(g);
    g.act({ type: 'activate', card: g.find('p1', 'hand', EV), ability: 'counter' });
    expect(hand(g, 'p1')).toEqual([V.c1]);
    expect(hand(g, 'p2')).toEqual([V.c2]);
  });
});
