/**
 * ST38-017 I've Won. Soon the Poison Will Start to Take Effect. (Black Event, cost 5).
 * "[Main] K.O. up to 1 of your opponent's Characters with a cost of 5 or less. Then, K.O. up to 1 of
 *  your Characters with a type including "Baroque Works".
 *  [Trigger] Activate this card's [Main] effect."
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  at,
  atMain,
  BW,
  BWI,
  chars,
  choose,
  chooseIfAsked,
  chooseNone,
  hand,
  kind,
  offered,
  playFromHand,
  pos,
  trash,
  VN,
} from './helpers-st37-38.ts';

const EV = 'ST38-017';

describe('ST38-017 [Main]', () => {
  it('K.O.s an opposing cost 5 or less Character (5 yes, 6 no), then one of my {Baroque Works} Characters', () => {
    const g = pos({ hand: [EV], characters: [BW.c4, VN.c1] }, { characters: [VN.c5, VN.c6] });
    playFromHand(g, EV);
    expect(kind(g)).toBe('choose');
    expect(offered(g)).toEqual([VN.c5]);
    choose(g, [at(g, 'p2', 'characters', VN.c5)]);
    // Second step: only my {Baroque Works} Characters, never the non-BW one.
    expect(kind(g)).toBe('choose');
    expect(g.decider).toBe('p1');
    expect(offered(g)).toEqual([BW.c4]);
    choose(g, [at(g, 'p1', 'characters', BW.c4)]);
    expect(chars(g)).toEqual([VN.c1]);
    expect(chars(g, 'p2')).toEqual([VN.c6]);
    expect(trash(g).sort()).toEqual([BW.c4, EV].sort());
    expect(trash(g, 'p2')).toEqual([VN.c5]);
  });

  it('both "up to 1" may be left empty', () => {
    const g = pos({ hand: [EV], characters: [BW.c4] }, { characters: [VN.c5] });
    playFromHand(g, EV);
    chooseNone(g);
    chooseIfAsked(g, []);
    if (kind(g) === 'choose') chooseNone(g);
    expect(chars(g)).toEqual([BW.c4]);
    expect(chars(g, 'p2')).toEqual([VN.c5]);
  });

  it('skipping the first K.O. still allows the second ("Then")', () => {
    const g = pos({ hand: [EV], characters: [BW.c4] }, { characters: [VN.c5] });
    playFromHand(g, EV);
    chooseNone(g);
    expect(kind(g)).toBe('choose');
    choose(g, [at(g, 'p1', 'characters', BW.c4)]);
    expect(chars(g)).toEqual([]);
    expect(chars(g, 'p2')).toEqual([VN.c5]);
  });

  it('no opposing target: the self K.O. step is still offered', () => {
    const g = pos({ hand: [EV], characters: [BW.c4] }, { characters: [VN.c6] });
    playFromHand(g, EV);
    expect(kind(g)).toBe('choose');
    expect(offered(g)).toEqual([BW.c4]);
    choose(g, [at(g, 'p1', 'characters', BW.c4)]);
    expect(chars(g, 'p2')).toEqual([VN.c6]);
  });

  it('no {Baroque Works} Character of mine: the opposing K.O. still happens and nothing else is asked', () => {
    const g = pos({ hand: [EV], characters: [VN.c1] }, { characters: [VN.c5] });
    playFromHand(g, EV);
    choose(g, [at(g, 'p2', 'characters', VN.c5)]);
    expect(atMain(g)).toBe(true);
    expect(chars(g)).toEqual([VN.c1]);
    expect(chars(g, 'p2')).toEqual([]);
  });

  it('a {Former Baroque Works} Character counts as a type including "Baroque Works"', () => {
    const g = pos({ hand: [EV], characters: [BW.formerC5, BWI.c2] }, { characters: [VN.c6] });
    playFromHand(g, EV);
    expect(offered(g)).toEqual([BW.formerC5, BWI.c2].sort());
  });

  it("the opponent's {Baroque Works} Characters are not offered for the second K.O.", () => {
    const g = pos({ hand: [EV], characters: [BWI.c2] }, { characters: [BW.c4] });
    playFromHand(g, EV);
    // First step: opponent's BW cost 4 is a legal first target; second step lists only my own.
    choose(g, [at(g, 'p2', 'characters', BW.c4)]);
    if (kind(g) === 'choose') expect(offered(g)).toEqual([BWI.c2]);
  });
});

describe('ST38-017 [Trigger]', () => {
  function triggered(p2chars: string[], p1chars: string[]) {
    const g = pos(
      { life: [EV, VN.mohji, VN.mohji], characters: p1chars },
      { characters: [VN.c4, ...p2chars] },
      'p2',
    );
    act(g, { type: 'attack', attacker: at(g, 'p2', 'characters', VN.c4), target: g.leader('p1') });
    act(g, { type: 'block', blocker: null });
    act(g, { type: 'endCounter' });
    expect(kind(g)).toBe('trigger');
    act(g, { type: 'trigger', activate: true });
    return g;
  }

  it('activates the [Main] effect for free: K.O. an opposing Character, then one of my {Baroque Works}', () => {
    const g = triggered([VN.c5], [BW.c4]);
    expect(kind(g)).toBe('choose');
    expect(g.decider).toBe('p1');
    choose(g, [at(g, 'p2', 'characters', VN.c4)]);
    expect(kind(g)).toBe('choose');
    choose(g, [at(g, 'p1', 'characters', BW.c4)]);
    expect(chars(g)).toEqual([]);
    expect(chars(g, 'p2')).toEqual([VN.c5]);
    expect(trash(g)).toContain(EV);
    expect(hand(g)).toEqual([]);
  });

  it('the opposing target obeys cost 5 or less here too', () => {
    const g = triggered([VN.c6], []);
    // The attacker (cost 4) is the only legal target.
    if (kind(g) === 'choose') expect(offered(g)).toEqual([VN.c4]);
  });
});
