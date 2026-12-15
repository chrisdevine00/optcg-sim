/**
 * ST38-013 Mr.5(Gem) (Black Character, cost 6, 7000, Counter +1000, {Baroque Works}).
 * "[On Play] If your Leader's type includes "Baroque Works" and your opponent has 2 or more
 *  Characters with a base cost of 4 or more, K.O. up to 1 of your opponent's Characters with a cost
 *  of 5 or less.
 *  [On K.O.] If your opponent has 6 or more cards in their hand, your opponent trashes 2 cards from
 *  their hand."
 */
import { describe, expect, it } from 'vitest';
import { KO_SRC, squardKo } from './st-b5/kit-stb5a.ts';
import {
  act,
  at,
  atMain,
  chars,
  choose,
  chooseIfAsked,
  chooseNone,
  endBattle,
  hand,
  kind,
  LD,
  offered,
  playFromHand,
  pos,
  SHRINK,
  times,
  trash,
  VN,
} from './helpers-st37-38.ts';

const G = 'ST38-013';

describe('ST38-013 [On Play]', () => {
  it('BW Leader and 2 opposing Characters with base cost 4+: K.O. one with cost 5 or less (5 yes, 6 no, 3 yes)', () => {
    const g = pos({ leader: LD.croc, hand: [G] }, { characters: [VN.c4, VN.c5, VN.c6, VN.c3] });
    playFromHand(g, G);
    expect(kind(g)).toBe('choose');
    expect(offered(g)).toEqual([VN.c3, VN.c4, VN.c5].sort());
    choose(g, [at(g, 'p2', 'characters', VN.c5)]);
    expect(chars(g, 'p2').sort()).toEqual([VN.c3, VN.c4, VN.c6].sort());
    expect(trash(g, 'p2')).toEqual([VN.c5]);
  });

  it('boundary: exactly 1 opposing Character with base cost 4+ (others cost 3): nothing happens', () => {
    const g = pos({ leader: LD.croc, hand: [G] }, { characters: [VN.c4, VN.c3, VN.c3] });
    playFromHand(g, G);
    expect(atMain(g)).toBe(true);
    expect(chars(g, 'p2')).toHaveLength(3);
  });

  it('exactly 2 with base cost 4+ is enough (the base cost 4 boundary)', () => {
    const g = pos({ leader: LD.croc, hand: [G] }, { characters: [VN.c4, VN.c4, VN.c3] });
    playFromHand(g, G);
    expect(kind(g)).toBe('choose');
  });

  it('non-BW Leader: nothing happens even with 2+ big Characters', () => {
    const g = pos({ leader: LD.luffy, hand: [G] }, { characters: [VN.c4, VN.c5] });
    playFromHand(g, G);
    expect(atMain(g)).toBe(true);
    expect(chars(g, 'p2')).toHaveLength(2);
  });

  it('"up to 1": may K.O. nothing', () => {
    const g = pos({ leader: LD.croc, hand: [G] }, { characters: [VN.c4, VN.c5] });
    playFromHand(g, G);
    chooseNone(g);
    expect(chars(g, 'p2')).toHaveLength(2);
  });

  it('condition met but no target with cost 5 or less: nothing is asked', () => {
    const g = pos({ leader: LD.croc, hand: [G] }, { characters: [VN.c6, VN.c7] });
    playFromHand(g, G);
    expect(atMain(g)).toBe(true);
    expect(chars(g, 'p2')).toHaveLength(2);
  });

  it('the condition counts BASE cost: a base 4 Character reduced to cost 0 still counts', () => {
    const g = pos({ leader: LD.croc, hand: [SHRINK.cost4, G] }, { characters: [VN.c4, VN.c4] });
    playFromHand(g, SHRINK.cost4);
    chooseIfAsked(g, [at(g, 'p2', 'characters', VN.c4, 0)]);
    const costs = g
      .zone('p2', 'characters')
      .map((c) => c.cost)
      .sort();
    expect(costs).toEqual([0, 4]);
    playFromHand(g, G);
    expect(kind(g)).toBe('choose');
  });

  it("the target filter uses the CURRENT cost: a cost 6 Character reduced to 2 can be K.O.'d", () => {
    const g = pos({ leader: LD.croc, hand: [SHRINK.cost4, G] }, { characters: [VN.c6, VN.c4] });
    playFromHand(g, SHRINK.cost4);
    chooseIfAsked(g, [at(g, 'p2', 'characters', VN.c6)]);
    expect(g.card(at(g, 'p2', 'characters', VN.c6)).cost).toBe(2);
    playFromHand(g, G);
    expect(offered(g)).toEqual([VN.c4, VN.c6].sort());
  });
});

describe('ST38-013 [On K.O.]', () => {
  function ko(opHand: number) {
    const g = pos(
      { characters: [{ card: G, rested: true }] },
      {
        characters: [VN.c7],
        hand: [VN.c1, VN.c2, VN.c3, VN.c4, VN.c5, VN.c6, VN.c8].slice(0, opHand),
      },
      'p2',
    );
    act(g, {
      type: 'attack',
      attacker: at(g, 'p2', 'characters', VN.c7),
      target: at(g, 'p1', 'characters', G),
    });
    endBattle(g);
    return g;
  }

  it('opponent has 6 cards (boundary): they trash 2 of their choice', () => {
    const g = ko(6);
    expect(kind(g)).toBe('choose');
    expect(g.decider).toBe('p2');
    choose(g, [g.find('p2', 'hand', VN.c1), g.find('p2', 'hand', VN.c2)]);
    expect(hand(g, 'p2')).toHaveLength(4);
    expect(trash(g, 'p2').sort()).toEqual([VN.c1, VN.c2].sort());
    expect(atMain(g, 'p2')).toBe(true);
  });

  it('opponent has 5 cards: nothing', () => {
    const g = ko(5);
    expect(atMain(g, 'p2')).toBe(true);
    expect(hand(g, 'p2')).toHaveLength(5);
  });

  it('opponent has 7 cards: exactly 2 are trashed', () => {
    const g = ko(7);
    const hh = g.zone('p2', 'hand');
    choose(g, [hh[0]!.instance, hh[1]!.instance]);
    expect(hand(g, 'p2')).toHaveLength(5);
  });

  it("by an opponent's effect: same", () => {
    const g = pos(
      { characters: [G] },
      { hand: [KO_SRC.squard, ...times(6, VN.c1)], characters: [KO_SRC.accino] },
      'p2',
    );
    squardKo(g, at(g, 'p1', 'characters', G));
    // Playing Squard left 6 cards in the opponent's hand.
    expect(kind(g)).toBe('choose');
    expect(g.decider).toBe('p2');
    const hh = g.zone('p2', 'hand');
    choose(g, [hh[0]!.instance, hh[1]!.instance]);
    expect(hand(g, 'p2')).toHaveLength(4);
  });
});
