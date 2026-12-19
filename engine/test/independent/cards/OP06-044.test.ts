/**
 * OP06-044 Gion (Character, Blue, cost 4, 5000, Counter +2000, type Navy).
 *
 * Card text: "[Your Turn][Once Per Turn] When your opponent activates an Event, your opponent must
 * place 1 card from their hand at the bottom of their deck."
 *
 * Rules: [Your Turn] = the owner's turn; [Once Per Turn] (CR 10-2-13); "must" is not optional; the
 * opponent chooses which card. Official Q&A (OP06-044): an Event's [Trigger] activated during
 * your turn does not make this effect activate.
 * Scenery: OP11-097 (Event, cost 1, [Counter] +1000 power), EB02-030 (Event, cost 2, [Counter] ...,
 * [Trigger] draw 1), OP01-055 (Event, cost 1, [Main] may rest 2 Characters: draw 2).
 */
import { describe, expect, it } from 'vitest';
import { act, attack, passBlock, play } from '../helpers.ts';
import { choiceCards, choose, kind, useCounter, chooseIfAsked } from './kit.ts';
import { deckOf, handOf, myTurn, SC, side, theirTurn } from './helpers-op06-ind-g2.ts';
import type { PlayerSpec } from '@optcg/engine';
import type { TestGame } from '../../fixtures/index.ts';

const GION = 'OP06-044';
const EV = 'OP11-097';
const EV2 = 'OP11-097';
const TRIG = 'EB02-030';
const MAIN = 'OP01-055';

/** p1 (Gion) attacks p2's Leader with Hajrudin; p2 is in the Counter Step. */
function game(p2: Partial<PlayerSpec> = {}, p1: Partial<PlayerSpec> = {}) {
  const g = myTurn(
    side(SC.luffy, SC.sunny, { characters: [GION, SC.c4], ...p1 }),
    side(SC.croc, SC.c1, {
      hand: [EV, SC.c2, SC.c3],
      costArea: { active: 3, rested: 0 },
      deck: [SC.c1, SC.c1, SC.c1, SC.c1, SC.c1],
      ...p2,
    }),
  );
  attack(g, g.find('p1', 'characters', SC.c4), g.leader('p2'));
  passBlock(g);
  return g;
}

function counter(g: TestGame, card = EV) {
  useCounter(g, g.find('p2', 'hand', card), g.leader('p2'));
  chooseIfAsked(g, [g.leader('p2')]);
}

describe('OP06-044 Gion: [Your Turn] [Once Per Turn] when the opponent activates an Event, they place 1 hand card at the bottom of their deck', () => {
  it('happy path: using an Event [Counter] on my turn forces the opponent to place a hand card at the bottom', () => {
    const g = game();
    counter(g);
    expect(kind(g)).toBe('choose');
    expect(g.decider).toBe('p2');
    choose(g, [g.find('p2', 'hand', SC.c2)]);
    expect(handOf(g, 'p2')).toEqual([SC.c3]);
    expect(deckOf(g, 'p2')[deckOf(g, 'p2').length - 1]).toBe(SC.c2);
    expect(deckOf(g, 'p2')).toHaveLength(6);
  });

  it('the opponent chooses which card: every remaining hand card is offered', () => {
    const g = game();
    counter(g);
    expect(choiceCards(g)).toEqual([SC.c2, SC.c3].sort());
    choose(g, [g.find('p2', 'hand', SC.c3)]);
    expect(deckOf(g, 'p2')[deckOf(g, 'p2').length - 1]).toBe(SC.c3);
  });

  it('it is mandatory: with a hand card left the opponent cannot skip it', () => {
    const g = game();
    counter(g);
    expect(g.legal().some((a) => a.type === 'done')).toBe(false);
  });

  it('with no card left in hand after the Event, nothing happens', () => {
    const g = game({ hand: [EV] });
    counter(g);
    expect(handOf(g, 'p2')).toEqual([]);
    expect(deckOf(g, 'p2')).toHaveLength(5);
    expect(kind(g)).toBe('counter');
  });

  it('[Once Per Turn]: a second Event in the same turn does not make the opponent place another card', () => {
    const g = game({ hand: [EV, EV2, SC.c2, SC.c3] });
    counter(g);
    choose(g, [g.find('p2', 'hand', SC.c2)]);
    counter(g, EV2);
    expect(handOf(g, 'p2')).toEqual([SC.c3]);
    expect(deckOf(g, 'p2')).toHaveLength(6);
  });

  it('[Your Turn]: when the opponent plays an Event on their own turn it does nothing', () => {
    const g = theirTurn(
      side(SC.luffy, SC.sunny, { characters: [GION] }),
      side(SC.croc, SC.c1, { hand: [MAIN, SC.c2], costArea: { active: 1, rested: 0 } }),
    );
    play(g, g.find('p2', 'hand', MAIN));
    if (kind(g) === 'optional') act(g, { type: 'optional', accept: false });
    expect(handOf(g, 'p2')).toEqual([SC.c2]);
    expect(kind(g)).toBe('main');
  });

  it("Q&A: an Event's [Trigger] activated during my turn does not activate Gion", () => {
    const g = myTurn(
      side(SC.luffy, SC.sunny, { characters: [GION, SC.c4] }),
      side(SC.croc, SC.c1, { life: [TRIG, SC.c1, SC.c1, SC.c1], hand: [SC.c2, SC.c3] }),
    );
    attack(g, g.find('p1', 'characters', SC.c4), g.leader('p2'));
    passBlock(g);
    act(g, { type: 'endCounter' });
    act(g, { type: 'trigger', activate: true });
    // The Trigger draws 1 card; nothing is placed at the bottom of the deck.
    expect(handOf(g, 'p2')).toHaveLength(3);
    expect(kind(g)).not.toBe('choose');
  });

  it("Gion's own player activating an Event on their turn does not make themselves place a card", () => {
    const g = myTurn(
      side(SC.luffy, SC.sunny, {
        characters: [GION],
        hand: [MAIN, SC.c2],
        costArea: { active: 1, rested: 0 },
      }),
      side(SC.croc, SC.c1, { hand: [SC.c3] }),
    );
    play(g, g.find('p1', 'hand', MAIN));
    if (kind(g) === 'optional') act(g, { type: 'optional', accept: false });
    expect(handOf(g, 'p1')).toEqual([SC.c2]);
    expect(handOf(g, 'p2')).toEqual([SC.c3]);
  });

  it('stats: 5000 power, Counter +2000 (a hand Gion adds 2000 in the Counter Step)', () => {
    const g = theirTurn(
      side(SC.luffy, SC.sunny, { hand: [GION] }),
      side(SC.croc, SC.c1, { characters: [SC.c4] }),
    );
    attack(g, g.find('p2', 'characters', SC.c4), g.leader('p1'));
    passBlock(g);
    useCounter(g, g.find('p1', 'hand', GION), g.leader('p1'));
    expect(g.power(g.leader('p1'))).toBe(7000);
  });
});
