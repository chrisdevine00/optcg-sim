/**
 * OP08-042 Edward Weevil (Character, Blue, cost 4, 5000, Counter +1000, {The Seven Warlords of the Sea}, Slash).
 *
 * Card text: "[DON!! x1] [When Attacking] Return up to 1 Character with a cost of 3 or less to the owner's
 * hand."
 *
 * Rules: [DON!! x1] is a plain condition (CR 8-3-2-3); "1 Character" is any Character, ours or the
 * opponent's, not Leaders (CR 2-6-2); cost limit 3 inclusive; "up to 1" may pick none (CR 8-4-4-1); the
 * card goes to its OWNER's hand.
 */
import { describe, expect, it } from 'vitest';
import {
  CH,
  LD,
  attackLeader,
  chars,
  choiceCards,
  choose,
  chooseNone,
  finishBattle,
  hand,
  kind,
  mine,
} from './helpers-op08-ind-g2.ts';

const WEEVIL = 'OP08-042';

function game(don = 1) {
  const g = mine(
    LD.kuja,
    {
      characters: [{ card: WEEVIL, don }, CH.sai, CH.hajrudin],
      costArea: { active: 10 - don, rested: 0 },
    },
    { characters: [CH.marco, CH.kingdew, CH.sunny] },
  );
  return { g, weevil: g.find('p1', 'characters', WEEVIL) };
}

describe("OP08-042 Edward Weevil: [DON!! x1] [When Attacking] return up to 1 Character with cost <=3 to its owner's hand", () => {
  it("happy path: an opposing cost-3 Character returns to the opponent's hand", () => {
    const { g, weevil } = game();
    attackLeader(g, weevil);
    choose(g, [g.find('p2', 'characters', CH.marco)]);
    expect(chars(g, 'p2')).toEqual([CH.kingdew, CH.sunny].sort());
    expect(hand(g, 'p2')).toEqual([CH.marco]);
    expect(kind(g)).toBe('block');
  });

  it('candidates: Characters of BOTH players with cost 3 or less (cost 4 and 5 and Weevil himself are not offered)', () => {
    const { g, weevil } = game();
    attackLeader(g, weevil);
    expect(choiceCards(g)).toEqual([CH.sai, CH.marco, CH.sunny].sort());
  });

  it('one of our own Characters may be chosen: it returns to OUR hand', () => {
    const { g, weevil } = game();
    attackLeader(g, weevil);
    choose(g, [g.find('p1', 'characters', CH.sai)]);
    expect(hand(g, 'p1')).toEqual([CH.sai]);
    expect(hand(g, 'p2')).toEqual([]);
    expect(chars(g, 'p1')).toEqual([WEEVIL, CH.hajrudin].sort());
  });

  it('without a DON!! given nothing fires: straight to the Block Step', () => {
    const { g, weevil } = game(0);
    attackLeader(g, weevil);
    expect(kind(g)).toBe('block');
    expect(chars(g, 'p2')).toHaveLength(3);
  });

  it('[DON!! x1] means 1 or more: with 2 DON!! it fires', () => {
    const { g, weevil } = game(2);
    attackLeader(g, weevil);
    expect(kind(g)).toBe('choose');
  });

  it('"up to 1": choosing none returns nothing and the attack carries on', () => {
    const { g, weevil } = game();
    attackLeader(g, weevil);
    chooseNone(g);
    expect(hand(g, 'p2')).toEqual([]);
    expect(kind(g)).toBe('block');
  });

  it('only one Character is returned', () => {
    const { g, weevil } = game();
    attackLeader(g, weevil);
    choose(g, [g.find('p2', 'characters', CH.sunny)]);
    expect(hand(g, 'p2')).toHaveLength(1);
    expect(chars(g, 'p2')).toHaveLength(2);
  });

  it('Leaders are not Characters: neither Leader is a candidate', () => {
    const { g, weevil } = game();
    attackLeader(g, weevil);
    expect(choiceCards(g)).not.toContain('ST01-001');
    expect(choiceCards(g)).not.toContain(LD.kuja);
  });

  it('the attack still resolves afterwards: the attack on the Leader connects', () => {
    const { g, weevil } = game();
    attackLeader(g, weevil);
    chooseNone(g);
    finishBattle(g);
    expect(g.life('p2')).toBe(3);
  });
});
