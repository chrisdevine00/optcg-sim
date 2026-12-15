/**
 * ST38-004 Miss.Goldenweek(Marianne) (Blue Character, cost 4, 5000, Counter +1000, {Baroque Works}).
 * "[On Play]/[On K.O.] Return up to 1 Character with a cost of 2 or less to the owner's hand."
 */
import { describe, expect, it } from 'vitest';
import { lightning } from './op18/kit-c.ts';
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
  trash,
  VN,
} from './helpers-st37-38.ts';

const G = 'ST38-004';

describe('ST38-004 [On Play]', () => {
  it('offers Characters of either player with cost 2 or less (2 yes, 3 no), not itself', () => {
    const g = pos({ hand: [G], characters: [VN.c1, VN.c3] }, { characters: [VN.c2, VN.c4] });
    playFromHand(g, G);
    expect(kind(g)).toBe('choose');
    expect(offered(g)).toEqual([VN.c1, VN.c2].sort());
  });

  it("an opposing Character returns to its OWNER's hand", () => {
    const g = pos({ hand: [G] }, { characters: [VN.c2, VN.c4] });
    playFromHand(g, G);
    choose(g, [at(g, 'p2', 'characters', VN.c2)]);
    expect(hand(g, 'p2')).toEqual([VN.c2]);
    expect(hand(g, 'p1')).toEqual([]);
    expect(chars(g, 'p2')).toEqual([VN.c4]);
  });

  it('may return my own Character to my hand', () => {
    const g = pos({ hand: [G], characters: [VN.c1] }, { characters: [VN.c4] });
    playFromHand(g, G);
    choose(g, [at(g, 'p1', 'characters', VN.c1)]);
    expect(hand(g, 'p1')).toEqual([VN.c1]);
    expect(chars(g).sort()).toEqual([G]);
  });

  it('"up to 1": may return nothing', () => {
    const g = pos({ hand: [G] }, { characters: [VN.c2] });
    playFromHand(g, G);
    chooseNone(g);
    expect(chars(g, 'p2')).toEqual([VN.c2]);
  });

  it('nothing with cost 2 or less: nothing is asked', () => {
    const g = pos({ hand: [G] }, { characters: [VN.c3, VN.c4] });
    playFromHand(g, G);
    expect(atMain(g)).toBe(true);
  });

  it('uses the current cost: a cost 4 Character reduced to 0 by -4 cost is a legal target', () => {
    const g = pos({ hand: [SHRINK.cost4, G] }, { characters: [VN.c4] });
    playFromHand(g, SHRINK.cost4);
    chooseIfAsked(g, [at(g, 'p2', 'characters', VN.c4)]);
    expect(g.card(at(g, 'p2', 'characters', VN.c4)).cost).toBe(0);
    playFromHand(g, G);
    expect(kind(g)).toBe('choose');
    expect(offered(g)).toEqual([VN.c4]);
  });
});

describe('ST38-004 [On K.O.]', () => {
  it("K.O.'d in battle: returns an eligible Character", () => {
    const g = pos(
      { characters: [{ card: G, rested: true }, VN.c1] },
      { characters: [VN.c5, VN.c2] },
      'p2',
    );
    act(g, {
      type: 'attack',
      attacker: at(g, 'p2', 'characters', VN.c5),
      target: at(g, 'p1', 'characters', G),
    });
    endBattle(g);
    expect(kind(g)).toBe('choose');
    expect(g.decider).toBe('p1');
    expect(offered(g)).toEqual([VN.c1, VN.c2].sort());
    choose(g, [at(g, 'p2', 'characters', VN.c2)]);
    expect(hand(g, 'p2')).toEqual([VN.c2]);
    expect(trash(g)).toEqual([G]);
  });

  it("K.O.'d by an opponent's effect: also fires", () => {
    const g = pos({ characters: [G, VN.c1] }, { leader: LD.kaido, hand: ['OP09-077'] }, 'p2');
    lightning(g, at(g, 'p1', 'characters', G));
    expect(kind(g)).toBe('choose');
    choose(g, [at(g, 'p1', 'characters', VN.c1)]);
    expect(hand(g, 'p1')).toEqual([VN.c1]);
  });
});
