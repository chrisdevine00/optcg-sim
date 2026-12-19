/**
 * OP03-060 Kalifa (Purple Character, cost 4, 4000, Counter +2000, {Galley-La Company}/{Water Seven}).
 * "[When Attacking] DON!! −1 (You may return the specified number of DON!! cards from your field to your
 * DON!! deck.): Draw 2 cards and trash 1 card from your hand."
 */
import { describe, expect, it } from 'vitest';
import {
  accept,
  act,
  choiceCards,
  choose,
  choices,
  decline,
  deckIds,
  donOf,
  fillN,
  handIds,
  kind,
  mine,
  offered,
  payDon,
  SC,
  trashIds,
} from './helpers-op03-ind-g3.ts';

const ME = 'OP03-060';
const deck = [SC.c5, SC.c4, ...fillN(SC.purpleFill, 13)];
const game = (hand: string[] = [SC.c1], active = 10) =>
  mine({ characters: [ME], hand, deck, costArea: { active, rested: 0 } });

function attackLeader(g: ReturnType<typeof game>) {
  act(g, { type: 'attack', attacker: g.find('p1', 'characters', ME), target: g.leader('p2') });
}

describe('OP03-060 Kalifa', () => {
  it('[When Attacking] offers DON!! −1 and returns exactly 1 DON!! to the DON!! deck', () => {
    const g = game();
    attackLeader(g);
    expect(offered(g, 'p1')).toBe(true);
    accept(g);
    payDon(g, 1);
    const d = donOf(g, 'p1');
    expect(d.active + d.rested).toBe(9);
    expect(d.deck).toBe(1);
  });

  it('draws 2 cards (the top two), then asks to trash 1 card from the hand', () => {
    const g = game();
    attackLeader(g);
    accept(g);
    payDon(g, 1);
    expect(kind(g)).toBe('choose');
    expect(handIds(g)).toEqual([SC.c1, SC.c4, SC.c5].sort());
    expect(deckIds(g)).toHaveLength(13);
  });

  it('the trashed card may be the one that was already in hand', () => {
    const g = game();
    attackLeader(g);
    accept(g);
    payDon(g, 1);
    choose(g, [g.find('p1', 'hand', SC.c1)]);
    expect(handIds(g)).toEqual([SC.c4, SC.c5].sort());
    expect(trashIds(g)).toEqual([SC.c1]);
  });

  it('the trashed card may be one just drawn (the trash comes after the draw)', () => {
    const g = game();
    attackLeader(g);
    accept(g);
    payDon(g, 1);
    choose(g, [g.find('p1', 'hand', SC.c5)]);
    expect(trashIds(g)).toEqual([SC.c5]);
    expect(handIds(g)).toEqual([SC.c1, SC.c4].sort());
  });

  it('with an empty hand: the 2 drawn cards are the only ones to choose from', () => {
    const g = game([]);
    attackLeader(g);
    accept(g);
    payDon(g, 1);
    expect(choiceCards(g).sort()).toEqual([SC.c4, SC.c5].sort());
    choose(g, [choices(g)[0]!]);
    expect(handIds(g)).toHaveLength(1);
    expect(trashIds(g)).toHaveLength(1);
  });

  it('exactly 1 card is trashed (not 2)', () => {
    const g = game();
    attackLeader(g);
    accept(g);
    payDon(g, 1);
    choose(g, [g.find('p1', 'hand', SC.c1)]);
    expect(trashIds(g)).toHaveLength(1);
    expect(handIds(g)).toHaveLength(2);
  });

  it('declining the cost: no DON!! returned, no draw, no trash', () => {
    const g = game();
    attackLeader(g);
    decline(g);
    expect(donOf(g, 'p1').deck).toBe(0);
    expect(handIds(g)).toEqual([SC.c1]);
    expect(deckIds(g)).toHaveLength(15);
    expect(trashIds(g)).toEqual([]);
  });

  it('no DON!! on my field: the effect cannot be used', () => {
    const g = game([SC.c1], 0);
    attackLeader(g);
    if (kind(g) === 'optional') expect(offered(g, 'p1')).toBe(false);
    expect(handIds(g)).toEqual([SC.c1]);
    expect(deckIds(g)).toHaveLength(15);
  });

  it('it is a [When Attacking] effect: nothing happens until Kalifa attacks', () => {
    const g = game();
    expect(kind(g)).toBe('main');
    expect(handIds(g)).toEqual([SC.c1]);
  });
});
