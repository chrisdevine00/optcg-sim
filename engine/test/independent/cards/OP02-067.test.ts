/**
 * OP02-067 Arabesque Brick Fist (Blue Event, cost 2, types Fish-Man / Impel Down).
 *
 * Card text: "[Main] Return up to 1 Character with a cost of 4 or less to the owner's hand.
 * [Trigger] Activate this card's [Main] effect."
 *
 * Q&A (OP02-067): the effect can return your own Character. Rules: the Character returns to its
 * owner's hand; "up to 1" may be none; the cost limit includes 4.
 */
import { describe, expect, it } from 'vitest';
import { attack, decision, isLegal, play } from '../helpers.ts';
import {
  BLUE,
  choiceCards,
  choose,
  chooseNone,
  count,
  kind,
  myTurn,
  RED,
  side,
  sortedIds,
  theirTurn,
  VAN,
} from './kit.ts';
import { SC, takeHit } from './helpers-op02-ind-g3.ts';

const E = SC.brickFist;

function mainGame() {
  return myTurn(
    side(SC.crocLeader, BLUE, {
      hand: [E],
      costArea: { active: 2, rested: 0 },
      characters: [VAN.sai],
    }),
    side(SC.luffy, RED, {
      characters: [VAN.hajrudin, VAN.kingdew, { card: VAN.marco, rested: true }],
    }),
  );
}

describe('OP02-067 Arabesque Brick Fist: [Main] return up to 1 Character, cost 4 or less, to the owner’s hand', () => {
  it('returns the opponent’s cost 4 Character (the boundary) to the opponent’s hand', () => {
    const g = mainGame();
    play(g, g.find('p1', 'hand', E));
    choose(g, [g.find('p2', 'characters', VAN.hajrudin)]);
    expect(sortedIds(g, 'p2', 'hand')).toEqual([VAN.hajrudin]);
    expect(sortedIds(g, 'p2', 'characters')).toEqual([VAN.kingdew, VAN.marco].sort());
    expect(count(g, 'p1', 'hand')).toBe(0);
  });

  it('offers cost 4 or less on both sides (rested too) but not the cost 5 Character', () => {
    const g = mainGame();
    play(g, g.find('p1', 'hand', E));
    expect(choiceCards(g)).toEqual([VAN.hajrudin, VAN.marco, VAN.sai].sort());
  });

  it('Q&A: your own Character can be returned, to your hand', () => {
    const g = mainGame();
    play(g, g.find('p1', 'hand', E));
    choose(g, [g.find('p1', 'characters', VAN.sai)]);
    expect(sortedIds(g, 'p1', 'hand')).toEqual([VAN.sai]);
    expect(sortedIds(g, 'p1', 'characters')).toEqual([]);
    expect(count(g, 'p2', 'hand')).toBe(0);
  });

  it('"up to 1": the decision allows at most one Character', () => {
    const g = mainGame();
    play(g, g.find('p1', 'hand', E));
    expect(decision(g)?.max).toBe(1);
    choose(g, [g.find('p2', 'characters', VAN.marco)]);
    expect(count(g, 'p2', 'characters')).toBe(2);
    expect(count(g, 'p2', 'hand')).toBe(1);
  });

  it('"up to 1": may return nothing', () => {
    const g = mainGame();
    play(g, g.find('p1', 'hand', E));
    chooseNone(g);
    expect(count(g, 'p2', 'characters')).toBe(3);
    expect(count(g, 'p1', 'characters')).toBe(1);
  });

  it('costs 2 DON!!: not playable with only 1 active', () => {
    const g = myTurn(
      side(SC.crocLeader, BLUE, { hand: [E], costArea: { active: 1, rested: 1 } }),
      side(SC.luffy, RED, { characters: [VAN.marco] }),
    );
    expect(isLegal(g, { type: 'playCard', card: g.find('p1', 'hand', E) })).toBe(false);
  });

  it('with no Character of cost 4 or less on the field nothing can be returned', () => {
    const g = myTurn(
      side(SC.crocLeader, BLUE, { hand: [E], costArea: { active: 2, rested: 0 } }),
      side(SC.luffy, RED, { characters: [VAN.kingdew] }),
    );
    play(g, g.find('p1', 'hand', E));
    expect(count(g, 'p2', 'characters')).toBe(1);
    expect(count(g, 'p2', 'hand')).toBe(0);
  });
});

describe('OP02-067 Arabesque Brick Fist: [Trigger] activate the [Main] effect', () => {
  function triggerGame() {
    return theirTurn(
      side(SC.crocLeader, BLUE, { life: [E, BLUE, BLUE, BLUE], characters: [VAN.sai] }),
      side(SC.luffy, RED, { characters: [VAN.hajrudin, VAN.kingdew] }),
    );
  }

  it('returns an opposing Character of cost 4 or less, without paying the cost', () => {
    const g = triggerGame();
    attack(g, g.leader('p2'), g.leader('p1'));
    takeHit(g, true);
    expect(kind(g)).toBe('choose');
    expect(choiceCards(g)).toEqual([VAN.hajrudin, VAN.sai].sort());
    choose(g, [g.find('p2', 'characters', VAN.hajrudin)]);
    expect(sortedIds(g, 'p2', 'hand')).toEqual([VAN.hajrudin]);
    expect(sortedIds(g, 'p1', 'trash')).toEqual([E]);
  });

  it('Q&A: the [Trigger] can return your own Character', () => {
    const g = triggerGame();
    attack(g, g.leader('p2'), g.leader('p1'));
    takeHit(g, true);
    choose(g, [g.find('p1', 'characters', VAN.sai)]);
    expect(sortedIds(g, 'p1', 'hand')).toEqual([VAN.sai]);
  });

  it('declining the [Trigger] returns nothing and the card goes to hand', () => {
    const g = triggerGame();
    attack(g, g.leader('p2'), g.leader('p1'));
    takeHit(g, false);
    expect(count(g, 'p2', 'characters')).toBe(2);
    expect(sortedIds(g, 'p1', 'hand')).toEqual([E]);
  });
});
