/**
 * OP07-100 Edison (Character, Yellow, cost 4, 5000, Counter +2000, types Scientist / Egghead).
 *
 * Card text (cards/data):
 *   "[On Play] If you have 2 or less Life cards, draw 2 cards and trash 2 card from your hand."
 *   "[Trigger] If your Leader is [Vegapunk], play this card."
 *
 * Rules: the condition is read when the [On Play] activates (CR 8-4-1-1); the trash is from hand,
 * chosen by the owner, and the cards just drawn are in hand. A [Trigger] with an unmet condition
 * does nothing and the card is trashed (RL-25).
 */
import { describe, expect, it } from 'vitest';
import { act, attack, decision, fill, passBlock, play } from '../helpers.ts';
import {
  reachablePickSets,
  choose,
  count,
  LEAD,
  RED,
  settleYes,
  side,
  theirTurn,
  VAN,
} from './kit.ts';
import { C, LD, mine } from './helpers-op07-ind-g4.ts';

function game(life: number) {
  return mine({
    hand: [C.edison, VAN.sai, VAN.marco],
    costArea: { active: 4, rested: 0 },
    life: fill(VAN.mohji, life),
    deck: [VAN.hajrudin, VAN.kingdew, ...fill(VAN.sunny, 10)],
  });
}

describe('OP07-100 Edison: [On Play] with 2 or less Life, draw 2 then trash 2 from hand', () => {
  it('happy path (2 Life): draws the top 2 cards, then the chosen 2 cards go to the trash', () => {
    const g = game(2);
    play(g, g.find('p1', 'hand', C.edison));
    expect(count(g, 'p1', 'hand')).toBe(4);
    expect(g.zone('p1', 'deck')).toHaveLength(10);
    choose(g, [g.find('p1', 'hand', VAN.sai), g.find('p1', 'hand', VAN.marco)]);
    expect(
      g
        .zone('p1', 'hand')
        .map((c) => c.card)
        .sort(),
    ).toEqual([VAN.hajrudin, VAN.kingdew].sort());
    expect(
      g
        .zone('p1', 'trash')
        .map((c) => c.card)
        .sort(),
    ).toEqual([VAN.sai, VAN.marco].sort());
  });

  it('the trash pick is made after drawing: the drawn cards are among the choices', () => {
    const g = game(2);
    play(g, g.find('p1', 'hand', C.edison));
    const all = [...reachablePickSets(g)].join('+');
    expect(all).toContain(VAN.hajrudin);
    expect(all).toContain(VAN.kingdew);
  });

  it('exactly 2 cards must be trashed (the decision asks for 2)', () => {
    const g = game(2);
    play(g, g.find('p1', 'hand', C.edison));
    const d = decision(g)!;
    expect(d.kind).toBe('choose');
    expect(d.min).toBe(2);
    expect(d.max).toBe(2);
  });

  it('a drawn card may be trashed instead of an older one', () => {
    const g = game(2);
    play(g, g.find('p1', 'hand', C.edison));
    choose(g, [g.find('p1', 'hand', VAN.hajrudin), g.find('p1', 'hand', VAN.kingdew)]);
    expect(
      g
        .zone('p1', 'hand')
        .map((c) => c.card)
        .sort(),
    ).toEqual([VAN.sai, VAN.marco].sort());
  });

  it('1 Life: the condition holds', () => {
    const g = game(1);
    play(g, g.find('p1', 'hand', C.edison));
    expect(g.zone('p1', 'deck')).toHaveLength(10);
  });

  it('0 Life: the condition holds', () => {
    const g = game(0);
    play(g, g.find('p1', 'hand', C.edison));
    expect(g.zone('p1', 'deck')).toHaveLength(10);
  });

  it('3 Life: nothing happens (no draw, no trash)', () => {
    const g = game(3);
    play(g, g.find('p1', 'hand', C.edison));
    expect(count(g, 'p1', 'hand')).toBe(2);
    expect(g.zone('p1', 'deck')).toHaveLength(12);
    expect(g.zone('p1', 'trash')).toHaveLength(0);
    expect(decision(g)).toMatchObject({ kind: 'main' });
  });
});

describe('OP07-100 Edison: [Trigger] if your Leader is [Vegapunk], play this card', () => {
  function trig(leader: string) {
    const g = theirTurn(
      side(leader, VAN.mohji, {
        life: [C.edison, ...fill(VAN.mohji, 2)],
        deck: [VAN.hajrudin, VAN.kingdew, ...fill(VAN.sunny, 10)],
      }),
      side(LEAD.luffy, RED),
    );
    attack(g, g.leader('p2'), g.leader('p1'));
    passBlock(g);
    act(g, { type: 'endCounter' });
    return g;
  }

  it('with a [Vegapunk] Leader Edison is played, and its [On Play] fires (2 Life left)', () => {
    const g = trig(LD.vegapunk);
    act(g, { type: 'trigger', activate: true });
    settleYes(g, 'p1', 0);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([C.edison]);
    expect(g.zone('p1', 'deck')).toHaveLength(10);
  });

  it('without a [Vegapunk] Leader nothing is played and the card is trashed', () => {
    const g = trig(LD.lucci);
    act(g, { type: 'trigger', activate: true });
    settleYes(g, 'p1', 0);
    expect(g.zone('p1', 'characters')).toHaveLength(0);
    expect(g.zone('p1', 'trash').map((c) => c.card)).toEqual([C.edison]);
  });
});
