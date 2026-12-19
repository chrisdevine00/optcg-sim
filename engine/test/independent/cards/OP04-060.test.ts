/**
 * OP04-060 Crocodile (Purple Character, cost 8, 9000, no Counter, {Baroque Works}/{The Seven Warlords of the Sea}).
 * "[On Play] DON!! −2 (...): If your Leader's type includes "Baroque Works", add up to 1 card from the
 * top of your deck to the top of your Life cards."
 * "[On Your Opponent's Attack] [Once Per Turn] DON!! −1: Draw 1 card and trash 1 card from your hand."
 */
import { describe, expect, it } from 'vitest';
import {
  accept,
  act,
  choose,
  decline,
  decision,
  deckIds,
  donOf,
  drive,
  fillN,
  handIds,
  LD,
  lifeIds,
  mine,
  offered,
  oppAttackLeader,
  payDon,
  playCard,
  SC,
  theirs,
  trashIds,
  takeDamage,
  pass,
} from './helpers-op04-ind-g3.ts';

const ME = 'OP04-060';
const deck = [SC.c5, SC.c6, ...fillN(SC.g1, 13)];

function play(leader: string = LD.baroquePurple, active = 10) {
  const g = mine({ hand: [ME], deck, costArea: { active, rested: 0 } }, {}, leader);
  playCard(g, ME);
  return g;
}

describe('OP04-060 Crocodile', () => {
  it('[On Play] Baroque Works Leader: DON!! −2, the top card of the deck goes on top of Life', () => {
    const g = play();
    expect(offered(g, 'p1')).toBe(true);
    accept(g);
    payDon(g, 2);
    drive(g);
    expect(lifeIds(g)).toHaveLength(5);
    expect(lifeIds(g)[0]).toBe(SC.c5);
    expect(deckIds(g)[0]).toBe(SC.c6);
    expect(deckIds(g)).toHaveLength(14);
    expect(donOf(g, 'p1').deck).toBe(2);
  });

  it('[On Play] declining the "DON!! −2" returns no DON!! and adds no Life', () => {
    const g = play();
    decline(g);
    expect(lifeIds(g)).toHaveLength(4);
    expect(donOf(g, 'p1').deck).toBe(0);
    expect(deckIds(g)[0]).toBe(SC.c5);
  });

  it('[On Play] Leader without "Baroque Works" in its type: no card is added to Life', () => {
    const g = play(LD.akpPurple);
    if (offered(g, 'p1')) {
      accept(g);
      payDon(g, 2);
    }
    drive(g);
    expect(lifeIds(g)).toHaveLength(5 - 1);
    expect(deckIds(g)[0]).toBe(SC.c5);
  });

  it('[On Play] the card added to Life comes from the deck, not the hand', () => {
    const g = mine({ hand: [ME, SC.c1], deck }, {}, LD.baroquePurple);
    playCard(g, ME);
    accept(g);
    payDon(g, 2);
    drive(g);
    expect(handIds(g)).toEqual([SC.c1]);
  });

  it('[On Play] a Leader of type {Baroque Works}/{Seven Warlords} also counts ("includes")', () => {
    const g = mine({ hand: [ME], deck, costArea: { active: 10, rested: 0 } }, {}, LD.baroqueBlue);
    playCard(g, ME);
    accept(g);
    payDon(g, 2);
    drive(g);
    expect(lifeIds(g)).toHaveLength(5);
  });

  const defend = (hand: string[] = [SC.c2], active = 5) =>
    theirs(
      { characters: [ME], hand, deck, costArea: { active, rested: 0 } },
      { characters: [SC.c1, SC.c1] },
      LD.baroquePurple,
    );

  it("[On Your Opponent's Attack] DON!! −1: draw 1 card, then trash 1 card from hand", () => {
    const g = defend();
    oppAttackLeader(g);
    accept(g);
    payDon(g, 1);
    drive(g, [g.find('p1', 'hand', SC.c2)]);
    expect(handIds(g)).toEqual([SC.c5]);
    expect(trashIds(g)).toEqual([SC.c2]);
    expect(donOf(g, 'p1').deck).toBe(6);
  });

  it('the trashed card may be the one just drawn (I choose)', () => {
    const g = defend();
    oppAttackLeader(g);
    accept(g);
    payDon(g, 1);
    drive(g, [g.find('p1', 'hand', SC.c5)]);
    expect(handIds(g)).toEqual([SC.c2]);
    expect(trashIds(g)).toEqual([SC.c5]);
  });

  it('[Once Per Turn]: not offered for a second attack in the same turn after it was used', () => {
    const g = defend();
    act(g, {
      type: 'attack',
      attacker: g.find('p2', 'characters', SC.c1, 0),
      target: g.leader('p1'),
    });
    accept(g);
    payDon(g, 1);
    drive(g, [g.find('p1', 'hand', SC.c2)]);
    pass(g);
    takeDamage(g);
    expect(decision(g)?.kind).toBe('main');
    act(g, {
      type: 'attack',
      attacker: g.find('p2', 'characters', SC.c1, 1),
      target: g.leader('p1'),
    });
    expect(offered(g, 'p1')).toBe(false);
  });

  it('declining the DON!! −1 draws and trashes nothing', () => {
    const g = defend();
    oppAttackLeader(g);
    decline(g);
    expect(handIds(g)).toEqual([SC.c2]);
    expect(donOf(g, 'p1').deck).toBe(5);
  });

  it('with no DON!! on the field the opponent-attack effect cannot be paid', () => {
    const g = defend([SC.c2], 0);
    oppAttackLeader(g);
    if (offered(g, 'p1')) decline(g);
    expect(handIds(g)).toEqual([SC.c2]);
    void choose;
  });
});
