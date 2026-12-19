/**
 * OP05-057 Hound Blaze (Event, Blue, cost 2, Navy).
 *
 * Card text: "[Main] Up to 1 of your Leader or Character cards gains +3000 power during this turn.
 * Then, place up to 1 Character with a cost of 2 or less at the bottom of the owner's deck.
 * [Trigger] Return up to 1 Character with a cost of 3 or less to the owner's hand."
 */
import { describe, expect, it } from 'vitest';
import {
  charsOf,
  choiceCards,
  choose,
  chooseNone,
  deckOf,
  drive,
  endTurn,
  handOf,
  hitAndTrigger,
  LD,
  mainEvent,
  mine,
  side,
  theirTurn,
  V,
} from './helpers-op05-ind-g2.ts';
import type { TestGame } from '../../fixtures/index.ts';

const EV = 'OP05-057';

function game(oppChars: string[] = [], mineChars: string[] = []): TestGame {
  return mine(LD.kid, { hand: [EV], characters: mineChars }, { characters: oppChars });
}
/** Play the Event: boost `boost` (a p1 instance picker), then place `place` (or nothing). */
function playEv(g: TestGame, boost: string | null, place: string | null) {
  mainEvent(g, g.find('p1', 'hand', EV), {
    picks: [boost ? [boost] : [], place ? [place] : []],
  });
}

describe('OP05-057 Hound Blaze [Main]: +3000 this turn, then place a cost <=2 Character at the bottom of the deck', () => {
  it('happy path: my Leader gets +3000 until end of turn and an opposing cost-2 Character goes to the bottom of its owner’s deck', () => {
    const g = game([V.c2]);
    playEv(g, g.leader('p1'), g.find('p2', 'characters', V.c2));
    expect(g.power(g.leader('p1'))).toBe(8000);
    expect(charsOf(g, 'p2')).toEqual([]);
    expect(deckOf(g, 'p2')).toHaveLength(16);
    expect(deckOf(g, 'p2')[15]).toBe(V.c2);
  });

  it('the +3000 can go to a Character instead', () => {
    const g = game([], [V.c3]);
    playEv(g, g.find('p1', 'characters', V.c3), null);
    expect(g.power(g.find('p1', 'characters', V.c3))).toBe(8000);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('"during this turn": the +3000 lasts through the turn and is gone the next turn', () => {
    const g = game();
    playEv(g, g.leader('p1'), null);
    expect(g.power(g.leader('p1'))).toBe(8000);
    endTurn(g);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('the placement needs a cost of 2 or less: of cost 3 and 2 opposing Characters only the cost-2 one is offered', () => {
    const g = game([V.c3, V.c2]);
    g.act({ type: 'playCard', card: g.find('p1', 'hand', EV) });
    choose(g, [g.leader('p1')]);
    expect(choiceCards(g)).toEqual([V.c2]);
  });

  it('the placement offers both sides’ cost <=2 Characters together', () => {
    const g = game([V.c3, V.c2], [V.c1]);
    g.act({ type: 'playCard', card: g.find('p1', 'hand', EV) });
    choose(g, [g.leader('p1')]);
    expect(choiceCards(g)).toEqual([V.c1, V.c2].sort());
  });

  it('"up to 1" for both parts: boosting nobody and placing nobody is allowed', () => {
    const g = game([V.c2]);
    playEv(g, null, null);
    expect(g.power(g.leader('p1'))).toBe(5000);
    expect(charsOf(g, 'p2')).toEqual([V.c2]);
  });

  it('"Then" is separate: placing works even if nobody is boosted', () => {
    const g = game([V.c2]);
    playEv(g, null, g.find('p2', 'characters', V.c2));
    expect(charsOf(g, 'p2')).toEqual([]);
  });

  it('it can place my own cost-2 Character at the bottom of my deck', () => {
    const g = game([], [V.c2]);
    playEv(g, g.leader('p1'), g.find('p1', 'characters', V.c2));
    expect(charsOf(g)).toEqual([]);
    expect(deckOf(g)[deckOf(g).length - 1]).toBe(V.c2);
  });

  it('the Event is placed in the trash after use', () => {
    const g = game();
    playEv(g, g.leader('p1'), null);
    expect(g.zone('p1', 'trash').map((c) => c.card)).toEqual([EV]);
    expect(handOf(g)).toEqual([]);
  });
});

describe('OP05-057 Hound Blaze [Trigger]: return up to 1 Character with a cost of 3 or less to its owner’s hand', () => {
  function trig(oppChars: string[]): TestGame {
    return theirTurn(
      side(LD.kid, V.filler, { life: [EV, V.filler, V.filler, V.filler] }),
      side(LD.luffy, V.red, { characters: oppChars }),
    );
  }
  it('happy path: returns an opposing cost-3 Character to its owner’s hand', () => {
    const g = trig([V.c3]);
    hitAndTrigger(g, g.leader('p2'), g.leader('p1'), true);
    drive(g, 'p1', { picks: [[g.find('p2', 'characters', V.c3)]] });
    expect(charsOf(g, 'p2')).toEqual([]);
    expect(handOf(g, 'p2')).toContain(V.c3);
  });

  it('a cost-4 Character is not offered', () => {
    const g = trig([V.c4, V.c3]);
    hitAndTrigger(g, g.leader('p2'), g.leader('p1'), true);
    expect(choiceCards(g)).toEqual([V.c3]);
  });

  it('"up to 1": choosing nobody returns nothing', () => {
    const g = trig([V.c3]);
    hitAndTrigger(g, g.leader('p2'), g.leader('p1'), true);
    chooseNone(g);
    expect(charsOf(g, 'p2')).toEqual([V.c3]);
  });
});
