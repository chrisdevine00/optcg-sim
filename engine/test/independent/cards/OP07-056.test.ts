/**
 * OP07-056 Slave Arrow (Event, Blue, cost 1, Kuja Pirates / Seven Warlords).
 *
 * Card text (cards/data):
 *   effectText: "[Counter] You may return 1 of your Characters with a cost of 2 or more to the
 *     owner's hand: Up to 1 of your Leader or Character cards gains +4000 power during this battle."
 *   triggerText: "Draw 2 cards and place 2 cards from your hand at the bottom of your deck in any
 *     order."
 */
import { describe, expect, it } from 'vitest';
import { act, attack, decision, fill, passBlock } from '../helpers.ts';
import {
  BLUE,
  canCounterWith,
  choose,
  chooseIfAsked,
  count,
  eventCounterTargets,
  offered,
  accept,
  decline,
  RED,
  sortedIds,
  theirTurn,
  VAN,
  settleYes,
} from './kit.ts';
import { CARD, LEAD, side } from './helpers-op07-ind-g1.ts';

const ARROW = 'OP07-056';

function counterGame(chars: (string | { card: string; rested?: boolean })[], active = 1) {
  const g = theirTurn(
    side(LEAD.crocodile, BLUE, {
      hand: [ARROW],
      characters: chars,
      costArea: { active, rested: 0 },
    }),
    side(LEAD.luffy, RED, { characters: [VAN.marco] }),
  );
  attack(g, g.find('p2', 'characters', VAN.marco), g.leader('p1'));
  passBlock(g);
  return g;
}

/** Use the Event with `cost` returned (if asked) and `target` boosted. */
function useArrow(g: ReturnType<typeof counterGame>, cost: string | null, target: string) {
  g.act(g.legal().find((a) => a.type === 'activate' && a.card === g.find('p1', 'hand', ARROW))!);
  if (offered(g, 'p1')) accept(g);
  if (cost) chooseIfAsked(g, [cost]);
  chooseIfAsked(g, [target]);
}

describe('OP07-056 Slave Arrow: [Counter] return 1 own Character (cost ≥ 2): +4000 this battle', () => {
  it('happy path: Genzo (cost 2) returns to hand, the Leader goes 5000 → 9000 and takes no damage', () => {
    const g = counterGame([CARD.genzo2]);
    const genzo = g.find('p1', 'characters', CARD.genzo2);
    useArrow(g, genzo, g.leader('p1'));
    expect(sortedIds(g, 'p1', 'hand')).toEqual([CARD.genzo2]);
    expect(g.power(g.leader('p1'))).toBe(9000);
    act(g, { type: 'endCounter' });
    expect(g.life('p1')).toBe(4);
  });

  it('cost: only Characters with cost 2 or more can be returned (a cost 1 Character cannot)', () => {
    const g = counterGame([CARD.merry1]);
    // With only a cost-1 Character the "return" cost cannot be paid: no boost can result.
    if (canCounterWith(g, g.find('p1', 'hand', ARROW))) {
      useArrow(g, null, g.leader('p1'));
    }
    expect(g.power(g.leader('p1'))).toBe(5000);
    expect(sortedIds(g, 'p1', 'characters')).toEqual([CARD.merry1]);
  });

  it('with a cost-1 and a cost-2 Character, the cost-2 one is the one returned', () => {
    const g = counterGame([CARD.merry1, CARD.genzo2]);
    useArrow(g, g.find('p1', 'characters', CARD.genzo2), g.leader('p1'));
    expect(sortedIds(g, 'p1', 'characters')).toEqual([CARD.merry1]);
    expect(sortedIds(g, 'p1', 'hand')).toEqual([CARD.genzo2]);
    expect(g.power(g.leader('p1'))).toBe(9000);
  });

  it('target: the returned Character is gone, but another Character can be the one boosted', () => {
    const g = counterGame([CARD.genzo2, VAN.hajrudin]);
    const haj = g.find('p1', 'characters', VAN.hajrudin);
    useArrow(g, g.find('p1', 'characters', CARD.genzo2), haj);
    expect(g.power(haj)).toBe(10000);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('"You may": declining the cost gives no +4000 and returns nothing', () => {
    const g = counterGame([CARD.genzo2]);
    g.act(g.legal().find((a) => a.type === 'activate' && a.card === g.find('p1', 'hand', ARROW))!);
    if (offered(g, 'p1')) decline(g);
    expect(g.power(g.leader('p1'))).toBe(5000);
    expect(sortedIds(g, 'p1', 'characters')).toEqual([CARD.genzo2]);
  });

  it('the boost is for this battle only', () => {
    const g = counterGame([CARD.genzo2]);
    useArrow(g, g.find('p1', 'characters', CARD.genzo2), g.leader('p1'));
    act(g, { type: 'endCounter' });
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('the Event costs 1: with no active DON!! it cannot be used', () => {
    const g = counterGame([CARD.genzo2], 0);
    expect(canCounterWith(g, g.find('p1', 'hand', ARROW))).toBe(false);
  });

  it('boost targets are only my Leader or Characters', () => {
    const g = counterGame([CARD.genzo2, VAN.hajrudin]);
    const t = eventCounterTargets(g, g.find('p1', 'hand', ARROW));
    // The cost (one of my two Characters) is paid first on the copy, so the other Character and the
    // Leader remain; the opponent's cards never appear.
    expect(t).toContain(g.leader('p1'));
    expect(t).not.toContain(g.leader('p2'));
    expect(t).not.toContain(g.find('p2', 'characters', VAN.marco));
    expect(t).toHaveLength(2);
  });

  it('[Trigger]: draw 2, then place 2 cards from hand at the bottom (hand and deck sizes net unchanged)', () => {
    const g = theirTurn(
      side(LEAD.crocodile, BLUE, {
        life: [ARROW, ...fill(BLUE, 3)],
        deck: [VAN.sai, VAN.marco, ...fill(BLUE, 10)],
        hand: [CARD.genzo2],
      }),
      side(LEAD.luffy, RED),
    );
    attack(g, g.leader('p2'), g.leader('p1'));
    passBlock(g);
    act(g, { type: 'endCounter' });
    expect(decision(g)).toMatchObject({ kind: 'trigger', player: 'p1' });
    act(g, { type: 'trigger', activate: true });
    // Hand now: Genzo + Sai + Marco; place 2 at the bottom.
    choose(g, [g.find('p1', 'hand', VAN.sai), g.find('p1', 'hand', VAN.marco)]);
    settleYes(g, 'p1');
    expect(sortedIds(g, 'p1', 'hand')).toEqual([CARD.genzo2]);
    const bot = g
      .zone('p1', 'deck')
      .slice(-2)
      .map((c) => c.card)
      .sort();
    expect(bot).toEqual([VAN.marco, VAN.sai].sort());
    expect(count(g, 'p1', 'deck')).toBe(12);
  });
});
