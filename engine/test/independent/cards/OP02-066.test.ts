/**
 * OP02-066 Impel Down All Stars (Blue Event, cost 1, type Impel Down).
 *
 * Card text: "[Main] You may trash 2 cards from your hand: If your Leader has the [Impel Down] type,
 * draw up to 2 cards. [Trigger] Draw 2 cards."
 *
 * Rules: the trash is a cost (paid before the colon); the Leader condition is checked on resolution,
 * so a Leader without the type still pays and draws nothing. "Up to 2" allows 0, 1 or 2.
 */
import { describe, expect, it } from 'vitest';
import { attack, play } from '../helpers.ts';
import {
  accept,
  BLUE,
  count,
  decline,
  kind,
  myTurn,
  offered,
  payWith,
  RED,
  side,
  sortedIds,
  theirTurn,
  VAN,
} from './kit.ts';
import { pickNumber, SC, takeHit } from './helpers-op02-ind-g3.ts';
import type { TestGame } from '../../fixtures/index.ts';

const E = SC.allStars;

function game(leader: string, hand: string[] = [E, VAN.sai, VAN.marco, VAN.thatch]) {
  return myTurn(
    side(leader, BLUE, {
      hand,
      costArea: { active: 1, rested: 0 },
      deck: [VAN.kingdew, VAN.hajrudin, ...Array.from({ length: 12 }, () => BLUE)],
    }),
    side(SC.luffy, RED),
  );
}

function payAndSettle(g: TestGame) {
  accept(g);
  payWith(g, [g.find('p1', 'hand', VAN.sai), g.find('p1', 'hand', VAN.marco)]);
}

describe('OP02-066 Impel Down All Stars: [Main] trash 2: if your Leader is {Impel Down}, draw up to 2', () => {
  it('Impel Down Leader: trash 2, draw 2', () => {
    const g = game(SC.ivankovLeader);
    play(g, g.find('p1', 'hand', E));
    payAndSettle(g);
    pickNumber(g, 2);
    expect(sortedIds(g, 'p1', 'hand')).toEqual([VAN.hajrudin, VAN.kingdew, VAN.thatch].sort());
    expect(sortedIds(g, 'p1', 'trash')).toEqual([E, VAN.marco, VAN.sai].sort());
    expect(count(g, 'p1', 'deck')).toBe(12);
  });

  it('"up to 2": drawing only 1 card is allowed', () => {
    const g = game(SC.ivankovLeader);
    play(g, g.find('p1', 'hand', E));
    payAndSettle(g);
    pickNumber(g, 1);
    expect(count(g, 'p1', 'hand')).toBe(2);
    expect(count(g, 'p1', 'deck')).toBe(13);
  });

  it('"up to 2": drawing 0 cards is allowed', () => {
    const g = game(SC.ivankovLeader);
    play(g, g.find('p1', 'hand', E));
    payAndSettle(g);
    pickNumber(g, 0);
    expect(count(g, 'p1', 'hand')).toBe(1);
    expect(count(g, 'p1', 'deck')).toBe(14);
  });

  it('a Leader without the {Impel Down} type: the 2 cards are still trashed but nothing is drawn', () => {
    const g = game(SC.crocLeader);
    play(g, g.find('p1', 'hand', E));
    payAndSettle(g);
    expect(kind(g)).toBe('main');
    expect(sortedIds(g, 'p1', 'hand')).toEqual([VAN.thatch]);
    expect(count(g, 'p1', 'trash')).toBe(3);
    expect(count(g, 'p1', 'deck')).toBe(14);
  });

  it('"You may": declining trashes nothing and draws nothing', () => {
    const g = game(SC.ivankovLeader);
    play(g, g.find('p1', 'hand', E));
    decline(g);
    expect(count(g, 'p1', 'hand')).toBe(3);
    expect(sortedIds(g, 'p1', 'trash')).toEqual([E]);
    expect(count(g, 'p1', 'deck')).toBe(14);
  });

  it('with fewer than 2 cards left in hand the cost cannot be paid', () => {
    const g = game(SC.ivankovLeader, [E, VAN.sai]);
    play(g, g.find('p1', 'hand', E));
    expect(offered(g, 'p1')).toBe(false);
    expect(count(g, 'p1', 'hand')).toBe(1);
    expect(count(g, 'p1', 'deck')).toBe(14);
  });
});

describe('OP02-066 Impel Down All Stars: [Trigger] draw 2 cards', () => {
  function triggerGame(leader: string) {
    return theirTurn(
      side(leader, BLUE, {
        life: [E, BLUE, BLUE, BLUE],
        deck: [VAN.kingdew, VAN.hajrudin, ...Array.from({ length: 12 }, () => BLUE)],
      }),
      side(SC.luffy, RED),
    );
  }

  it('draws 2 cards when activated (no Leader condition on the [Trigger])', () => {
    const g = triggerGame(SC.crocLeader);
    attack(g, g.leader('p2'), g.leader('p1'));
    takeHit(g, true);
    expect(sortedIds(g, 'p1', 'hand')).toEqual([VAN.hajrudin, VAN.kingdew].sort());
    expect(sortedIds(g, 'p1', 'trash')).toEqual([E]);
    expect(count(g, 'p1', 'deck')).toBe(12);
  });

  it('declining the [Trigger] adds the Life card to hand and draws nothing', () => {
    const g = triggerGame(SC.crocLeader);
    attack(g, g.leader('p2'), g.leader('p1'));
    takeHit(g, false);
    expect(sortedIds(g, 'p1', 'hand')).toEqual([E]);
    expect(count(g, 'p1', 'deck')).toBe(14);
  });
});
