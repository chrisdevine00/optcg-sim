/**
 * OP07-037 More Pizza!! (Event, Green, cost 1, types Bonney Pirates / Supernovas).
 *
 * Card text (cards/data):
 *   effectText: "[Main] Look at 5 cards from the top of your deck; reveal up to 1 [Supernovas] type
 *     card other than [More Pizza!!] and add it to your hand. Then, place the rest at the bottom of
 *     your deck in any order."
 *   triggerText: "Draw 1 card."
 *
 * Rules relied on: "[Supernovas] type" is an exact type match (CR 2-4-3) and covers any card
 * category (Characters and Events); the name exclusion is by card name; "up to" may be none in a
 * secret area (CR 8-4-4-2); the owner orders the rest (CR 3-1-7); RL-25 ([Trigger] costs nothing).
 */
import { describe, expect, it } from 'vitest';
import { act, attack, decision, fill, passBlock } from '../helpers.ts';
import {
  choiceCards,
  choose,
  chooseNone,
  deckOf,
  donOf,
  game,
  LEAD,
  offeredCard,
  RED,
  SC,
  settleYes,
  side,
  sortedIds,
  theirTurn,
} from './helpers-op07-ind-g2.ts';

const ME = 'OP07-037';
const NOVA_EVENT = 'OP13-038'; // Gum-Gum Elephant Gun, Green Event, type Supernovas
const TOP5 = [SC.novaZoro, SC.novaApoo, ME, SC.c3p5, NOVA_EVENT];

function setup(top: string[] = TOP5) {
  return game({
    hand: [ME],
    costArea: { active: 1, rested: 0 },
    deck: [...top, ...fill(RED, 10)],
  });
}

function cast(g: ReturnType<typeof setup>) {
  act(g, { type: 'playCard', card: g.find('p1', 'hand', ME) });
}

describe('OP07-037 More Pizza!!: [Main] look at 5, add a [Supernovas] card other than itself', () => {
  it('happy path: add [Roronoa Zoro] (Supernovas); the other four go to the bottom; the Event is trashed', () => {
    const g = setup();
    cast(g);
    choose(g, [offeredCard(g, SC.novaZoro)]);
    settleYes(g, 'p1');
    expect(sortedIds(g, 'p1', 'hand')).toEqual([SC.novaZoro]);
    const deck = deckOf(g);
    expect(deck).toHaveLength(14);
    expect(deck[0]).toBe(RED);
    expect(deck.slice(-4).sort()).toEqual([SC.novaApoo, ME, SC.c3p5, NOVA_EVENT].sort());
    expect(sortedIds(g, 'p1', 'trash')).toEqual([ME]);
    expect(donOf(g, 'p1').active).toBe(0);
  });

  it('candidates: Supernovas Characters and Events, but not [More Pizza!!] itself and not other types', () => {
    const g = setup();
    cast(g);
    expect(choiceCards(g)).toEqual([SC.novaZoro, SC.novaApoo, NOVA_EVENT].sort());
  });

  it('a [Supernovas] Event can be added', () => {
    const g = setup();
    cast(g);
    choose(g, [offeredCard(g, NOVA_EVENT)]);
    settleYes(g, 'p1');
    expect(sortedIds(g, 'p1', 'hand')).toEqual([NOVA_EVENT]);
  });

  it('"up to 1": adding none sends all 5 to the bottom', () => {
    const g = setup();
    cast(g);
    chooseNone(g);
    settleYes(g, 'p1');
    expect(g.zone('p1', 'hand')).toHaveLength(0);
    const deck = deckOf(g);
    expect(deck[0]).toBe(RED);
    expect(deck.slice(-5).sort()).toEqual([...TOP5].sort());
  });

  it('only 1 card is added even though 3 qualify', () => {
    const g = setup();
    cast(g);
    choose(g, [offeredCard(g, SC.novaApoo)]);
    settleYes(g, 'p1');
    expect(g.zone('p1', 'hand')).toHaveLength(1);
  });

  it('only the top 5 are looked at: a [Supernovas] card at position 6 is not offered', () => {
    const g = setup([SC.c3p5, SC.c2p4, SC.c1p3, SC.c4p6, SC.c5p7]);
    // Put a Supernovas card sixth.
    const g2 = game({
      hand: [ME],
      costArea: { active: 1, rested: 0 },
      deck: [SC.c3p5, SC.c2p4, SC.c1p3, SC.c4p6, SC.c5p7, SC.novaZoro, ...fill(RED, 9)],
    });
    void g;
    cast(g2);
    chooseNone(g2);
    settleYes(g2, 'p1');
    expect(g2.zone('p1', 'hand')).toHaveLength(0);
    expect(deckOf(g2)[0]).toBe(SC.novaZoro);
  });

  it('no [Supernovas] card in the top 5 (only the Event itself): all 5 go to the bottom', () => {
    const top = [ME, SC.c3p5, SC.c2p4, SC.c1p3, SC.c4p6];
    const g = setup(top);
    cast(g);
    if (choiceCards(g).length > 0) chooseNone(g);
    settleYes(g, 'p1');
    expect(g.zone('p1', 'hand')).toHaveLength(0);
    expect(deckOf(g).slice(-5).sort()).toEqual([...top].sort());
  });
});

describe('OP07-037 More Pizza!!: [Trigger] draw 1 card', () => {
  it('RL-25: from Life, the [Trigger] draws 1 card at no cost and the Event is trashed', () => {
    const g = theirTurn(
      side(LEAD.shanks, RED, { life: [ME, ...fill(RED, 3)], deck: [SC.c3p5, ...fill(RED, 10)] }),
      side(LEAD.luffy, RED),
    );
    attack(g, g.leader('p2'), g.leader('p1'));
    passBlock(g);
    act(g, { type: 'endCounter' });
    expect(decision(g)).toMatchObject({ kind: 'trigger', player: 'p1' });
    act(g, { type: 'trigger', activate: true });
    settleYes(g, 'p1');
    expect(sortedIds(g, 'p1', 'hand')).toEqual([SC.c3p5]);
    expect(sortedIds(g, 'p1', 'trash')).toEqual([ME]);
    expect(g.zone('p1', 'deck')).toHaveLength(10);
  });
});
