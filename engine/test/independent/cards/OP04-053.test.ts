/**
 * OP04-053 Page One (Blue Character, cost 4, 6000, no Counter, {Animal Kingdom Pirates}).
 * "[DON!! x1] [Once Per Turn] When you activate an Event, draw 1 card. Then, place 1 card from your
 * hand at the bottom of your deck."
 * Official Q&A: activating an Event's [Trigger] is not activating an Event, so no draw.
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  canCounterWith,
  decision,
  deckIds,
  drive,
  fillN,
  handIds,
  KO_EVENT,
  koByEffect,
  LD,
  lifeIds,
  mine,
  playCard,
  SC,
  theirs,
  toCounterStep,
  toDamage,
  useCounter,
  chooseIfAsked,
  trashIds,
  charIds,
} from './helpers-op04-ind-g3.ts';

const ME = 'OP04-053';
const EV = SC.eventMain;

const deck = [SC.c5, SC.c6, ...fillN(SC.g1, 13)];
const page = (don: number) => ({ card: ME, don });

function go(hand: string[], don = 1, extraChars: string[] = []) {
  return mine(
    {
      hand,
      characters: [page(don) as never, ...extraChars],
      deck,
      costArea: { active: 5, rested: 0 },
    },
    {},
    LD.akpBlue,
  );
}

describe('OP04-053 Page One', () => {
  it('with 1 DON!! attached: activating an Event draws 1 card, then 1 card from hand goes to the deck bottom', () => {
    const g = go([EV, SC.c2]);
    playCard(g, EV);
    drive(g, [g.find('p1', 'hand', SC.c2)]);
    expect(handIds(g)).toEqual([SC.c5]);
    expect(deckIds(g)[0]).toBe(SC.c6);
    expect(deckIds(g)[deckIds(g).length - 1]).toBe(SC.c2);
    expect(deckIds(g)).toHaveLength(15);
  });

  it('with no DON!! attached the ability is inactive: no draw', () => {
    const g = go([EV, SC.c2], 0);
    playCard(g, EV);
    drive(g);
    expect(handIds(g)).toEqual([SC.c2]);
    expect(deckIds(g)[0]).toBe(SC.c5);
  });

  it('the placed card may be the card just drawn', () => {
    const g = go([EV, SC.c2]);
    playCard(g, EV);
    drive(g, [g.find('p1', 'hand', SC.c5)]);
    expect(handIds(g)).toEqual([SC.c2]);
    expect(deckIds(g)[deckIds(g).length - 1]).toBe(SC.c5);
  });

  it('placing is not optional: with only the drawn card in hand it must go to the bottom', () => {
    const g = go([EV]);
    playCard(g, EV);
    drive(g);
    // the draw has happened and the placing is a required pick (min 1)
    expect(decision(g)).toMatchObject({ kind: 'choose', min: 1, max: 1 });
    act(g, { type: 'pick', choice: g.find('p1', 'hand', SC.c5) });
    expect(handIds(g)).toEqual([]);
    expect(deckIds(g)[deckIds(g).length - 1]).toBe(SC.c5);
  });

  it('[Once Per Turn]: a second Event in the same turn draws nothing', () => {
    const g = go([EV, EV, SC.c2]);
    playCard(g, EV);
    drive(g, [g.find('p1', 'hand', SC.c2)]);
    const before = handIds(g);
    expect(before).toEqual([EV, SC.c5].sort());
    playCard(g, EV);
    drive(g);
    expect(handIds(g)).toEqual([SC.c5]);
    expect(deckIds(g)[0]).toBe(SC.c6);
  });

  it("Q&A: an Event's [Trigger] activated from Life does not count: no draw", () => {
    const g = theirs(
      { characters: [page(1) as never], life: [SC.eventTrigger, SC.g1, SC.g1], deck },
      {},
      LD.akpBlue,
    );
    toCounterStep(g);
    toDamage(g);
    act(g, { type: 'trigger', activate: true });
    drive(g);
    expect(handIds(g)).toEqual([]);
    expect(deckIds(g)[0]).toBe(SC.c5);
    expect(lifeIds(g)).toHaveLength(2);
  });

  it('an Event [Counter] used in a battle is an Event activation: draws and places', () => {
    const g = theirs(
      { characters: [page(1) as never], hand: [SC.eventCounter, SC.c2], deck },
      { characters: [SC.c1] },
      LD.akpBlue,
    );
    toCounterStep(g);
    expect(canCounterWith(g, g.find('p1', 'hand', SC.eventCounter))).toBe(true);
    useCounter(g, g.find('p1', 'hand', SC.eventCounter), g.leader('p1'));
    chooseIfAsked(g, []);
    drive(g, [g.find('p1', 'hand', SC.c2)]);
    expect(handIds(g)).toEqual([SC.c5]);
    expect(deckIds(g)[deckIds(g).length - 1]).toBe(SC.c2);
  });

  it('an opponent\'s Event activation does not trigger it ("When you activate")', () => {
    const g = theirs(
      { characters: [page(1) as never, SC.c3], deck },
      { hand: [KO_EVENT], costArea: { active: 5, rested: 0 } },
      LD.akpBlue,
    );
    koByEffect(g, g.find('p1', 'characters', SC.c3));
    expect(handIds(g)).toEqual([]);
    expect(deckIds(g)[0]).toBe(SC.c5);
    expect(charIds(g)).toEqual([ME]);
    void decision;
    void trashIds;
  });

  it('playing a Character does not count as activating an Event', () => {
    const g = go([SC.c2, SC.c3]);
    playCard(g, SC.c2);
    drive(g);
    expect(handIds(g)).toEqual([SC.c3]);
    expect(deckIds(g)[0]).toBe(SC.c5);
  });
});
