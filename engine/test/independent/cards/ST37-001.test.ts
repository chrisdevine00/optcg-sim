/**
 * ST37-001 Monkey.D.Luffy (Red/Blue Leader, 5000, 3 Life, {Alabasta}/{Straw Hat Crew}).
 * "Under the rules of this game, you can only include {Alabasta} type cards in your deck.
 *  [When Attacking] Draw 2 cards. Then, at the end of this turn, trash cards from your hand until
 *  you have 7 cards in your hand."
 */
import { createGame, InvalidSetup } from '@optcg/engine';
import { describe, expect, it } from 'vitest';
import { cards } from '../../fixtures/index.ts';
import {
  act,
  at,
  atMain,
  choose,
  endBattle,
  endTurn,
  hand,
  kind,
  LD,
  pos,
  times,
  trash,
  VN,
} from './helpers-st37-38.ts';

const L = 'ST37-001';

function attackLeader(g: ReturnType<typeof pos>) {
  act(g, { type: 'attack', attacker: at(g, 'p1', 'leader', L), target: g.leader('p2') });
  endBattle(g);
}

describe('ST37-001 Luffy Leader', () => {
  it('[When Attacking] draws 2 cards', () => {
    const g = pos({ leader: L, hand: times(2, VN.c1) });
    attackLeader(g);
    expect(hand(g)).toHaveLength(4);
    expect(g.zone('p1', 'deck')).toHaveLength(8);
  });

  it('end of turn with 9 in hand: trash cards until 7 remain, the owner picks which', () => {
    const g = pos({ leader: L, hand: [...times(5, VN.c1), VN.c2, VN.c3, VN.c4] });
    attackLeader(g);
    expect(hand(g)).toHaveLength(10);
    // Nothing is trashed during the Main Phase.
    expect(trash(g)).toEqual([]);
    endTurn(g);
    // p1 must choose 3 cards to trash.
    expect(kind(g)).toBe('choose');
    const hc = g.zone('p1', 'hand');
    const pickIds = [
      hc.find((c) => c.card === VN.c2)!,
      hc.find((c) => c.card === VN.c3)!,
      hc.find((c) => c.card === VN.c4)!,
    ].map((c) => c.instance);
    choose(g, pickIds);
    expect(hand(g)).toHaveLength(7);
    expect(trash(g).sort()).toEqual([VN.c2, VN.c3, VN.c4].sort());
    expect(atMain(g, 'p2')).toBe(true);
  });

  it('exactly 7 in hand after drawing: nothing is trashed', () => {
    const g = pos({ leader: L, hand: times(5, VN.c1) });
    attackLeader(g);
    expect(hand(g)).toHaveLength(7);
    endTurn(g);
    expect(atMain(g, 'p2')).toBe(true);
    expect(hand(g)).toHaveLength(7);
    expect(trash(g)).toEqual([]);
  });

  it('8 in hand after drawing: exactly one card is trashed', () => {
    const g = pos({ leader: L, hand: times(6, VN.c1) });
    attackLeader(g);
    endTurn(g);
    expect(kind(g)).toBe('choose');
    choose(g, [g.zone('p1', 'hand')[0]!.instance]);
    expect(hand(g)).toHaveLength(7);
    expect(trash(g)).toHaveLength(1);
  });

  it('fewer than 7 in hand: nothing is trashed (hand is not topped up)', () => {
    const g = pos({ leader: L, hand: [] });
    attackLeader(g);
    expect(hand(g)).toHaveLength(2);
    endTurn(g);
    expect(hand(g)).toHaveLength(2);
    expect(trash(g)).toEqual([]);
  });

  it('the hand size is checked at end of turn, not right after the draw (cards played in between count)', () => {
    const g = pos({ leader: L, hand: [...times(5, VN.c1), VN.c2] });
    attackLeader(g);
    // 8 in hand now; the attack is over and we are back in the Main Phase: play a 2-cost Character.
    expect(hand(g)).toHaveLength(8);
    act(g, { type: 'playCard', card: g.find('p1', 'hand', VN.c2) });
    while (kind(g) === 'choose')
      act(
        g,
        g.legal().find((a) => a.type === 'pick')!,
      );
    expect(hand(g)).toHaveLength(7);
    endTurn(g);
    expect(atMain(g, 'p2')).toBe(true);
    expect(trash(g)).toEqual([]);
  });

  it('only {Alabasta} cards may be in the deck', () => {
    const lookup = cards();
    const alabasta = [
      'ST01-003',
      'ST01-009',
      'OP04-007',
      'EB02-001',
      'OP13-011',
      'OP18-003',
      'OP18-043',
      'ST37-004',
      'ST37-011',
      'ST37-002',
      'ST37-003',
      'ST37-005',
      'ST37-006',
      'ST37-007',
    ];
    const main = alabasta.flatMap((id) => times(4, id)).slice(0, 50);
    const p2Main = [
      'OP01-023',
      'OP01-018',
      'OP02-006',
      'OP02-007',
      'OP02-020',
      'ST01-003',
      'ST01-009',
      'OP04-007',
      'ST01-008',
      'EB01-005',
      'ST01-002',
      'ST01-004',
      'ST01-005',
    ]
      .flatMap((id) => times(4, id))
      .slice(0, 50);
    const p2 = { leader: LD.luffy, main: p2Main };
    expect(() =>
      createGame({ seed: 1, cards: lookup, decks: { p1: { leader: L, main }, p2 } }),
    ).not.toThrow();
    const bad = [...main.slice(0, 49), VN.c3];
    expect(() =>
      createGame({ seed: 1, cards: lookup, decks: { p1: { leader: L, main: bad }, p2 } }),
    ).toThrow(InvalidSetup);
  });
});
