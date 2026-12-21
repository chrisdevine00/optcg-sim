/**
 * OP14-094 Mr.5(Gem) (Black Character, cost 5, 6000, Counter +1000, {Baroque Works}).
 * "[Blocker]
 *  [On Play] If there is a Character with a cost of 0 or with a cost of 8 or more, draw 2 cards and
 *  trash 1 card from your hand."
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  at,
  atMain,
  blockWith,
  choose,
  chars,
  hand,
  kind,
  offered,
  playFromHand,
  pos,
  type Side,
  SHRINK,
  trash,
  VN,
  deck,
} from './helpers-held-ind-gA.ts';

const M5 = 'OP14-094';
/** Deck whose top two cards are known, so the draw is visible. */
const TOP = ['OP01-023', 'OP01-018'];
const DECK = [...TOP, ...Array.from({ length: 8 }, () => VN.gordon)];

function play(p1: Side, p2: Side = {}) {
  const g = pos({ hand: [M5, VN.c2], deck: DECK, ...p1 }, p2);
  playFromHand(g, M5);
  return g;
}

describe('OP14-094 Mr.5(Gem)', () => {
  it('[On Play] an opponent Character with cost 8: draw 2, then trash 1 from hand', () => {
    const g = play({}, { characters: [VN.c8] });
    // Hand is the Fullbody plus the two drawn cards; one must be trashed.
    expect(hand(g)).toEqual([VN.c2, ...TOP]);
    expect(kind(g)).toBe('choose');
    expect(g.decider).toBe('p1');
    choose(g, [at(g, 'p1', 'hand', VN.c2)]);
    expect(hand(g)).toEqual(TOP);
    expect(trash(g)).toEqual([VN.c2]);
    expect(deck(g)).toHaveLength(8);
    expect(atMain(g)).toBe(true);
  });

  it('the trash may take a card that was just drawn', () => {
    const g = play({}, { characters: [VN.c8] });
    expect(offered(g)).toEqual([VN.c2, ...TOP].sort());
    choose(g, [at(g, 'p1', 'hand', 'OP01-018')]);
    expect(hand(g)).toEqual([VN.c2, 'OP01-023']);
    expect(trash(g)).toEqual(['OP01-018']);
  });

  it('a Character of yours with cost 8 also counts ("there is a Character")', () => {
    const g = play({ characters: [VN.c8] });
    expect(kind(g)).toBe('choose');
    choose(g, [at(g, 'p1', 'hand', VN.c2)]);
    expect(hand(g)).toHaveLength(2);
    expect(trash(g)).toEqual([VN.c2]);
  });

  it('a cost of 10 counts too (8 or more)', () => {
    const g = play({}, { characters: [VN.c10] });
    expect(kind(g)).toBe('choose');
    choose(g, [at(g, 'p1', 'hand', VN.c2)]);
    expect(hand(g)).toHaveLength(2);
  });

  it('cost 7 is not enough: nothing is drawn or trashed', () => {
    const g = play({}, { characters: [VN.c7] });
    expect(atMain(g)).toBe(true);
    expect(hand(g)).toEqual([VN.c2]);
    expect(trash(g)).toEqual([]);
  });

  it('no Character with cost 0 or 8+ (costs 1 to 7 only): nothing happens', () => {
    const g = play({ characters: [VN.c1, VN.c5] }, { characters: [VN.c3, VN.c6] });
    expect(atMain(g)).toBe(true);
    expect(hand(g)).toEqual([VN.c2]);
    expect(deck(g)).toHaveLength(10);
  });

  it("Mr.5's own cost of 5 does not count", () => {
    const g = play({});
    expect(atMain(g)).toBe(true);
    expect(chars(g)).toEqual([M5]);
    expect(hand(g)).toEqual([VN.c2]);
  });

  it('a Character whose cost was reduced to 0 counts', () => {
    // Hina gives up to 1 of the opponent's Characters -4 cost this turn: Hajrudin (cost 4) becomes 0.
    const g = pos({ hand: [SHRINK.cost4, M5, VN.c2], deck: DECK }, { characters: [VN.c4] });
    playFromHand(g, SHRINK.cost4);
    choose(g, [at(g, 'p2', 'characters', VN.c4)]);
    expect(g.card(at(g, 'p2', 'characters', VN.c4)).cost).toBe(0);
    playFromHand(g, M5);
    expect(kind(g)).toBe('choose');
    expect(hand(g)).toHaveLength(3);
    choose(g, [at(g, 'p1', 'hand', VN.c2)]);
    expect(hand(g)).toHaveLength(2);
  });

  it('[Blocker]: redirects the attack and takes the hit', () => {
    const g = pos({ characters: [M5] }, { characters: [VN.c1] }, 'p2');
    act(g, { type: 'attack', attacker: at(g, 'p2', 'characters', VN.c1), target: g.leader('p1') });
    expect(
      g.legal().some((a) => a.type === 'block' && a.blocker === at(g, 'p1', 'characters', M5)),
    ).toBe(true);
    blockWith(g, at(g, 'p1', 'characters', M5));
    expect(g.zone('p1', 'life')).toHaveLength(3);
    expect(chars(g)).toEqual([M5]);
  });
});
