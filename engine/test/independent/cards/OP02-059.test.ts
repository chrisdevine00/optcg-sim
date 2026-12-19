/**
 * OP02-059 Boa Hancock (Blue Character, cost 4, 5000, Counter 1000, types Kuja Pirates / Seven
 * Warlords / Impel Down).
 *
 * Card text: "[When Attacking] Draw 1 card and trash 1 card from your hand. Then, trash up to 3 cards
 * from your hand."
 *
 * Q&A (OP02-051, OP02-069, same wording): "trash up to 3" may be 0 to 3 cards.
 * Rules: the first trash is exactly 1 card and not optional; there is no [On Play].
 */
import { describe, expect, it } from 'vitest';
import { attack, decision, play } from '../helpers.ts';
import {
  BLUE,
  choiceCards,
  choose,
  chooseNone,
  count,
  kind,
  myTurn,
  offered,
  RED,
  side,
  sortedIds,
  VAN,
} from './kit.ts';
import { SC } from './helpers-op02-ind-g3.ts';
import type { PlayerSpec } from '@optcg/engine';
import type { TestGame } from '../../fixtures/index.ts';

const H = 'OP02-059';

function game(hand: string[], p1: Partial<PlayerSpec> = {}) {
  return myTurn(
    side(SC.crocLeader, BLUE, {
      hand,
      characters: [H],
      deck: [VAN.kingdew, ...Array.from({ length: 12 }, () => BLUE)],
      ...p1,
    }),
    side(SC.luffy, RED),
  );
}
const go = (g: TestGame) => attack(g, g.find('p1', 'characters', H), g.leader('p2'));

describe('OP02-059 Boa Hancock: [When Attacking] draw 1, trash 1, then trash up to 3', () => {
  it('draws 1 card, then asks for exactly 1 card to trash (min 1, max 1, not optional)', () => {
    const g = game([VAN.sai, VAN.marco]);
    go(g);
    expect(count(g, 'p1', 'hand')).toBe(3);
    expect(count(g, 'p1', 'deck')).toBe(12);
    expect(offered(g, 'p1')).toBe(false);
    const d = decision(g)!;
    expect(d.kind).toBe('choose');
    expect([d.min, d.max]).toEqual([1, 1]);
  });

  it('the drawn card is in hand and can be the one trashed', () => {
    const g = game([VAN.sai, VAN.marco]);
    go(g);
    expect(choiceCards(g)).toEqual([VAN.kingdew, VAN.marco, VAN.sai].sort());
    choose(g, [g.find('p1', 'hand', VAN.kingdew)]);
    expect(sortedIds(g, 'p1', 'trash')).toEqual([VAN.kingdew]);
  });

  it('then asks for up to 3 more cards, excluding the one already trashed', () => {
    const g = game([VAN.sai, VAN.marco, VAN.thatch]);
    go(g);
    choose(g, [g.find('p1', 'hand', VAN.sai)]);
    const d = decision(g)!;
    expect(d.kind).toBe('choose');
    expect([d.min, d.max]).toEqual([0, 3]);
    expect(choiceCards(g)).toEqual([VAN.kingdew, VAN.marco, VAN.thatch].sort());
  });

  it('trashing 3 more leaves the remaining hand card and 4 cards in the trash', () => {
    const g = game([VAN.sai, VAN.marco, VAN.thatch]);
    go(g);
    choose(g, [g.find('p1', 'hand', VAN.sai)]);
    choose(g, [
      g.find('p1', 'hand', VAN.marco),
      g.find('p1', 'hand', VAN.thatch),
      g.find('p1', 'hand', VAN.kingdew),
    ]);
    expect(count(g, 'p1', 'hand')).toBe(0);
    expect(count(g, 'p1', 'trash')).toBe(4);
  });

  it('Q&A: the "up to 3" may be 0 cards', () => {
    const g = game([VAN.sai, VAN.marco, VAN.thatch]);
    go(g);
    choose(g, [g.find('p1', 'hand', VAN.sai)]);
    chooseNone(g);
    expect(count(g, 'p1', 'hand')).toBe(3);
    expect(count(g, 'p1', 'trash')).toBe(1);
  });

  it('"up to 3" may be fewer: trashing 1 or 2 cards is allowed', () => {
    const g = game([VAN.sai, VAN.marco, VAN.thatch]);
    go(g);
    choose(g, [g.find('p1', 'hand', VAN.sai)]);
    choose(g, [g.find('p1', 'hand', VAN.marco), g.find('p1', 'hand', VAN.thatch)]);
    expect(count(g, 'p1', 'hand')).toBe(1);
    expect(count(g, 'p1', 'trash')).toBe(3);
  });

  it('with an empty hand: draws 1, trashes that card, and nothing is left for the "up to 3"', () => {
    const g = game([]);
    go(g);
    expect(count(g, 'p1', 'hand')).toBe(1);
    expect(kind(g)).toBe('choose');
    choose(g, [g.find('p1', 'hand', VAN.kingdew)]);
    expect(count(g, 'p1', 'hand')).toBe(0);
    expect(count(g, 'p1', 'trash')).toBe(1);
    expect(sortedIds(g, 'p1', 'trash')).toEqual([VAN.kingdew]);
  });

  it('there is no [On Play]: playing Hancock from hand draws and trashes nothing', () => {
    const g = myTurn(
      side(SC.crocLeader, BLUE, {
        hand: [H, VAN.sai],
        costArea: { active: 4, rested: 0 },
      }),
      side(SC.luffy, RED),
    );
    play(g, g.find('p1', 'hand', H));
    expect(kind(g)).toBe('main');
    expect(count(g, 'p1', 'hand')).toBe(1);
    expect(count(g, 'p1', 'deck')).toBe(15);
  });
});
