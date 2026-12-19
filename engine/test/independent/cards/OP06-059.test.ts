/**
 * OP06-059 White Snake (Event, Blue, cost 2, type Navy).
 *
 * Card text: "[Counter] Up to 1 of your Leader or Character cards gains +1000 power during this
 * turn, and draw 1 card."
 * "[Trigger] Look at 5 cards from the top of your deck and place them at the top or bottom of
 * your deck in any order."
 *
 * Rules: [Counter] is used in the Counter Step and costs 2; "during this turn" (not battle) lasts
 * to the end of the turn; "up to 1"; the [Trigger] rearranges the top 5: the group goes to the top
 * or the bottom, and the owner orders the cards (CR 3-1-7).
 */
import { describe, expect, it } from 'vitest';
import { act, attack, passBlock, endTurn } from '../helpers.ts';
import {
  canCounterWith,
  choose,
  chooseIfAsked,
  eventCounterTargets,
  kind,
  useCounter,
} from './kit.ts';
import {
  attackLeader,
  deckOf,
  endCounter,
  handOf,
  orderCards,
  pickOpt,
  SC,
  side,
  theirTurn,
  trashOf,
} from './helpers-op06-ind-g2.ts';
import type { PlayerSpec } from '@optcg/engine';

const EV = 'OP06-059';
const DECK = [SC.c1, SC.c2, SC.c3, SC.c4, SC.c5, SC.c6, SC.c7];

function game(p1: Partial<PlayerSpec> = {}, attackerCard: string = SC.c4) {
  const g = theirTurn(
    side(SC.luffy, SC.sunny, {
      hand: [EV],
      deck: DECK,
      costArea: { active: 2, rested: 0 },
      characters: [SC.c3],
      ...p1,
    }),
    side(SC.croc, SC.c1, { characters: [attackerCard] }),
  );
  attack(g, g.find('p2', 'characters', attackerCard), g.leader('p1'));
  passBlock(g);
  return g;
}

describe('OP06-059 White Snake: [Counter] +1000 this turn and draw 1; [Trigger] look at 5 and place them at the top or bottom', () => {
  it('happy path: the Leader gains +1000 and I draw the top card', () => {
    const g = game();
    useCounter(g, g.find('p1', 'hand', EV), g.leader('p1'));
    chooseIfAsked(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(6000);
    expect(handOf(g)).toEqual([SC.c1]);
    expect(deckOf(g)).toEqual(DECK.slice(1));
  });

  it('a Character can be the target', () => {
    const g = game();
    const c3 = g.find('p1', 'characters', SC.c3);
    useCounter(g, g.find('p1', 'hand', EV), c3);
    chooseIfAsked(g, [c3]);
    expect(g.power(c3)).toBe(6000);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('targets: the Leader or one of my Characters', () => {
    const g = game();
    expect(eventCounterTargets(g, g.find('p1', 'hand', EV)).sort()).toEqual(
      [g.leader('p1'), g.find('p1', 'characters', SC.c3)].sort(),
    );
  });

  it('the +1000 saves the Leader when it makes the difference (attacker 5000 vs Leader 5000+1000)', () => {
    const g = game({}, SC.c3);
    useCounter(g, g.find('p1', 'hand', EV), g.leader('p1'));
    chooseIfAsked(g, [g.leader('p1')]);
    act(g, { type: 'endCounter' });
    expect(g.life('p1')).toBe(4);
  });

  it('"during this turn": the +1000 is still there after the battle ends', () => {
    const g = game();
    useCounter(g, g.find('p1', 'hand', EV), g.leader('p1'));
    chooseIfAsked(g, [g.leader('p1')]);
    act(g, { type: 'endCounter' });
    expect(g.power(g.leader('p1'))).toBe(6000);
  });

  it('the boost ends with the turn: the Leader is back to 5000 on my own turn', () => {
    const g = game({}, SC.c2);
    useCounter(g, g.find('p1', 'hand', EV), g.leader('p1'));
    chooseIfAsked(g, [g.leader('p1')]);
    act(g, { type: 'endCounter' });
    endTurn(g);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('the Event goes to the trash after use', () => {
    const g = game();
    useCounter(g, g.find('p1', 'hand', EV), g.leader('p1'));
    chooseIfAsked(g, [g.leader('p1')]);
    expect(trashOf(g)).toEqual([EV]);
  });

  it('costs 2: not usable with only 1 active DON!!', () => {
    const g = game({ costArea: { active: 1, rested: 1 } });
    expect(kind(g)).toBe('counter');
    expect(canCounterWith(g, g.find('p1', 'hand', EV))).toBe(false);
  });

  function trig(order: 'top' | 'bottom', wanted: string[]) {
    const g = theirTurn(
      side(SC.luffy, SC.sunny, { life: [EV, SC.sunny, SC.sunny, SC.sunny], deck: DECK }),
      side(SC.croc, SC.c1, { characters: [SC.c4] }),
    );
    attackLeader(g, g.find('p2', 'characters', SC.c4));
    endCounter(g);
    act(g, { type: 'trigger', activate: true });
    pickOpt(g, order);
    orderCards(g, wanted);
    return g;
  }

  it('[Trigger] top: the 5 cards stay on top in the order chosen; the other 2 stay below', () => {
    const g = trig('top', [SC.c5, SC.c4, SC.c3, SC.c2, SC.c1]);
    expect(deckOf(g)).toEqual([SC.c5, SC.c4, SC.c3, SC.c2, SC.c1, SC.c6, SC.c7]);
  });

  it('[Trigger] bottom: the 5 cards go below the other 2, in the order chosen', () => {
    const g = trig('bottom', [SC.c3, SC.c1, SC.c5, SC.c2, SC.c4]);
    expect(deckOf(g)).toEqual([SC.c6, SC.c7, SC.c3, SC.c1, SC.c5, SC.c2, SC.c4]);
  });

  it('[Trigger] only looks at 5: the 6th and 7th cards are not rearranged', () => {
    const g = trig('bottom', []);
    expect(deckOf(g).slice(0, 2)).toEqual([SC.c6, SC.c7]);
    expect(deckOf(g)).toHaveLength(7);
  });

  void choose;
});
