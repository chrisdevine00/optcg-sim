/**
 * OP01-067 Crocodile (Blue Character, cost 7, 7000, Counter +1000, {Baroque Works}/{The Seven Warlords of the Sea}).
 * Card text: "[Banish] (When this card deals damage, the target card is trashed without activating its
 * Trigger.) [DON!! x1] Give blue Events in your hand -1 cost."
 * Q&A: with several of these effects active the cost of an Event never goes below 0.
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  activeDon,
  at,
  atMain,
  attack,
  endBattle,
  hand,
  kind,
  playFromHand,
  pos,
  restedDon,
  trash,
  VN,
} from './helpers-op01-ind-g3.ts';

const U = 'OP01-067';
const BLUE_EV1 = 'OP06-057'; // Blue Event, cost 1, [Main] (+1000 power to a Leader or Character)
const BLUE_EV2 = 'OP05-057'; // Blue Event, cost 2, [Main] (+3000 power to a Leader or Character)
const GREEN_EV1 = 'OP01-055'; // You Can Be My Samurai!!: Green Event, cost 1, [Main]
const TRIG = 'OP01-057'; // Paradise Waterfall: has a [Trigger]

const costOf = (g: ReturnType<typeof pos>, card: string, who: 'p1' | 'p2' = 'p1') =>
  g.card(at(g, who, 'hand', card)).playCost ?? g.card(at(g, who, 'hand', card)).cost;

describe('OP01-067 Crocodile: [Banish]', () => {
  it('a Life card hit by Crocodile is trashed and its [Trigger] cannot be activated', () => {
    const g = pos({ characters: [U] }, { life: [TRIG, VN.mohji, VN.mohji] });
    attack(g, at(g, 'p1', 'characters', U), g.leader('p2'));
    endBattle(g);
    expect(g.life('p2')).toBe(2);
    expect(trash(g, 'p2')).toEqual([TRIG]);
    expect(hand(g, 'p2')).toEqual([]);
    expect(atMain(g, 'p1')).toBe(true);
  });

  it('contrast: a non-[Banish] 7000 attacker hitting the same Life card lets the owner activate the [Trigger]', () => {
    const g = pos({ characters: [VN.c5] }, { life: [TRIG, VN.mohji, VN.mohji] });
    attack(g, at(g, 'p1', 'characters', VN.c5), g.leader('p2'));
    act(g, { type: 'block', blocker: null });
    act(g, { type: 'endCounter' });
    expect(kind(g)).toBe('trigger');
    expect(g.decider).toBe('p2');
  });
});

describe('OP01-067 Crocodile: [DON!! x1] blue Events in your hand cost 1 less', () => {
  it('a cost 1 blue Event costs 0 and can be played with no active DON!!', () => {
    const g = pos({
      hand: [BLUE_EV1],
      characters: [{ card: U, don: 1 }],
      costArea: { active: 0, rested: 9 },
    });
    expect(costOf(g, BLUE_EV1)).toBe(0);
    expect(
      g.legal().some((a) => a.type === 'playCard' && a.card === at(g, 'p1', 'hand', BLUE_EV1)),
    ).toBe(true);
  });

  it('a cost 2 blue Event costs 1', () => {
    const g = pos({ hand: [BLUE_EV2], characters: [{ card: U, don: 1 }] });
    expect(costOf(g, BLUE_EV2)).toBe(1);
  });

  it('without DON!! attached there is no reduction', () => {
    const g = pos({ hand: [BLUE_EV1, BLUE_EV2], characters: [U] });
    expect(costOf(g, BLUE_EV1)).toBe(1);
    expect(costOf(g, BLUE_EV2)).toBe(2);
  });

  it('with no active DON!! a cost 1 blue Event cannot be played without Crocodile’s DON!!', () => {
    const g = pos({
      hand: [BLUE_EV1],
      characters: [U],
      costArea: { active: 0, rested: 10 },
    });
    expect(g.legal().some((a) => a.type === 'playCard')).toBe(false);
  });

  it('events of other colors are not reduced', () => {
    const g = pos({ hand: [GREEN_EV1], characters: [{ card: U, don: 1 }] });
    expect(costOf(g, GREEN_EV1)).toBe(1);
  });

  it('blue Characters in hand are not reduced (Events only)', () => {
    const g = pos({ hand: [VN.mohji], characters: [{ card: U, don: 1 }] });
    expect(costOf(g, VN.mohji)).toBe(1);
  });

  it('Q&A: two Crocodiles never take a cost 1 Event below 0', () => {
    const g = pos({
      hand: [BLUE_EV1],
      characters: [
        { card: U, don: 1 },
        { card: U, don: 1 },
      ],
    });
    expect(costOf(g, BLUE_EV1)).toBe(0);
  });

  it('two Crocodiles together reduce a cost 2 blue Event by 2', () => {
    const g = pos({
      hand: [BLUE_EV2],
      characters: [
        { card: U, don: 1 },
        { card: U, don: 1 },
      ],
    });
    expect(costOf(g, BLUE_EV2)).toBe(0);
  });

  it('only your own hand is affected: the opponent’s blue Events keep their cost', () => {
    const g = pos({ characters: [{ card: U, don: 1 }] }, { hand: [BLUE_EV1] });
    expect(costOf(g, BLUE_EV1, 'p2')).toBe(1);
  });

  it('playing the reduced Event spends only the reduced cost (0 DON!! for a cost 1 Event)', () => {
    const g = pos({
      hand: [BLUE_EV1],
      characters: [{ card: U, don: 1 }],
      costArea: { active: 3, rested: 0 },
    });
    playFromHand(g, BLUE_EV1);
    expect(trash(g)).toContain(BLUE_EV1);
    expect(restedDon(g, 'p1')).toBe(0);
    expect(activeDon(g, 'p1')).toBe(3);
  });

  it('playing a cost 2 Event with one Crocodile spends 1 DON!!', () => {
    const g = pos({
      hand: [BLUE_EV2],
      characters: [{ card: U, don: 1 }],
      costArea: { active: 3, rested: 0 },
    });
    playFromHand(g, BLUE_EV2);
    expect(trash(g)).toContain(BLUE_EV2);
    expect(restedDon(g, 'p1')).toBe(1);
  });
});
