/**
 * ST38-008 Mr.0(Crocodile) (Black Character, cost 7, 7000, no Counter, {Seven Warlords}/{Baroque Works}).
 * "[On Play]/[On K.O.] Choose one:
 *  - Play up to 1 Character card with a type including "Baroque Works" and a cost of 5 or less from your trash.
 *  - K.O. up to 1 of your opponent's Characters with a cost of 5 or less."
 */
import { describe, expect, it } from 'vitest';
import { KO_SRC, squardKo } from './st-b5/kit-stb5a.ts';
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
  endBattle,
  kind,
  offered,
  optionChoices,
  playFromHand,
  pos,
  SHRINK,
  trash,
  VN,
} from './helpers-st37-38.ts';

const M = 'ST38-008';
const BW6 = 'OP12-069'; // {Baroque Works}, cost 6

const mode = (g: ReturnType<typeof pos>, n: 0 | 1) => {
  expect(optionChoices(g).sort()).toEqual(['0', '1']);
  act(g, { type: 'pick', choice: { option: String(n) } });
};

describe('ST38-008 [On Play]: mode 1, play from trash', () => {
  it('offers {Baroque Works} Characters of cost 5 or less (5 yes, 6 no, non-BW no, {Former BW} yes) and plays one', () => {
    const g = pos({ hand: [M], trash: [BW.c5, BW6, VN.c2, BW.formerC5, BWI.c3] }, {});
    playFromHand(g, M);
    mode(g, 0);
    expect(kind(g)).toBe('choose');
    expect(offered(g)).toEqual([BW.c5, BW.formerC5, BWI.c3].sort());
    choose(g, [g.find('p1', 'trash', BW.c5)]);
    expect(chars(g).sort()).toEqual([BW.c5, M].sort());
    expect(trash(g)).toHaveLength(4);
  });

  it('"up to 1": may play nothing', () => {
    const g = pos({ hand: [M], trash: [BW.c5] }, {});
    playFromHand(g, M);
    mode(g, 0);
    chooseNone(g);
    expect(chars(g)).toEqual([M]);
  });

  it('no eligible card in trash: nothing happens', () => {
    const g = pos({ hand: [M], trash: [BW6, VN.c2] }, { characters: [VN.c3] });
    playFromHand(g, M);
    mode(g, 0);
    if (kind(g) === 'choose') chooseNone(g);
    expect(atMain(g)).toBe(true);
    expect(chars(g)).toEqual([M]);
    expect(chars(g, 'p2')).toEqual([VN.c3]);
  });
});

describe('ST38-008 [On Play]: mode 2, K.O.', () => {
  it('K.O.s an opposing Character with cost 5 or less (5 yes, 6 no)', () => {
    const g = pos({ hand: [M], trash: [BW.c5] }, { characters: [VN.c5, VN.c6, VN.c1] });
    playFromHand(g, M);
    mode(g, 1);
    expect(offered(g)).toEqual([VN.c1, VN.c5].sort());
    choose(g, [at(g, 'p2', 'characters', VN.c5)]);
    expect(chars(g, 'p2').sort()).toEqual([VN.c1, VN.c6].sort());
    expect(trash(g, 'p2')).toEqual([VN.c5]);
    // The other mode did not happen.
    expect(chars(g)).toEqual([M]);
  });

  it('"up to 1": may K.O. nothing', () => {
    const g = pos({ hand: [M] }, { characters: [VN.c5] });
    playFromHand(g, M);
    mode(g, 1);
    chooseNone(g);
    expect(chars(g, 'p2')).toEqual([VN.c5]);
  });

  it('uses the current cost: a cost 6 Character at -4 cost is a legal target', () => {
    const g = pos({ hand: [SHRINK.cost4, M] }, { characters: [VN.c6] });
    playFromHand(g, SHRINK.cost4);
    chooseIfAsked(g, [at(g, 'p2', 'characters', VN.c6)]);
    expect(g.card(at(g, 'p2', 'characters', VN.c6)).cost).toBe(2);
    playFromHand(g, M);
    mode(g, 1);
    expect(offered(g)).toEqual([VN.c6]);
  });

  it("only the opponent's Characters, never my own", () => {
    const g = pos({ hand: [M], characters: [VN.c1] }, { characters: [VN.c2] });
    playFromHand(g, M);
    mode(g, 1);
    expect(offered(g)).toEqual([VN.c2]);
  });
});

describe('ST38-008 [On K.O.]', () => {
  it("K.O.'d in battle: asks the mode, K.O. mode works", () => {
    const g = pos(
      { characters: [{ card: M, rested: true }] },
      { characters: [VN.c7, VN.c3] },
      'p2',
    );
    act(g, {
      type: 'attack',
      attacker: at(g, 'p2', 'characters', VN.c7),
      target: at(g, 'p1', 'characters', M),
    });
    endBattle(g);
    expect(g.decider).toBe('p1');
    mode(g, 1);
    choose(g, [at(g, 'p2', 'characters', VN.c3)]);
    expect(chars(g, 'p2')).toEqual([VN.c7]);
  });

  it("K.O.'d by an effect: play mode brings a {Baroque Works} Character back from trash", () => {
    const g = pos(
      { characters: [M], trash: [BW.c4] },
      { hand: [KO_SRC.squard], characters: [KO_SRC.accino] },
      'p2',
    );
    squardKo(g, at(g, 'p1', 'characters', M));
    mode(g, 0);
    choose(g, [g.find('p1', 'trash', BW.c4)]);
    expect(chars(g)).toEqual([BW.c4]);
    expect(trash(g)).toEqual([M]);
  });
});
