/**
 * ST38-001 Mr.0(Crocodile) (Blue/Black Leader, 5000, 4 Life, {The Seven Warlords of the Sea}/{Baroque Works}).
 * "[When Attacking] You may trash 1 card from your hand: Draw 1 card.
 *  [Activate: Main] [Once Per Turn] You may K.O. 1 of your Characters with a type including
 *  "Baroque Works" and a base cost of 3 or more: Draw 1 card."
 */
import { describe, expect, it } from 'vitest';
import {
  abilities,
  accept,
  act,
  at,
  atMain,
  BW,
  BWI,
  chars,
  choose,
  decline,
  deck,
  endBattle,
  hand,
  kind,
  offered,
  pos,
  trash,
  VN,
} from './helpers-st37-38.ts';

const L = 'ST38-001';

function leaderAttack(p1: Parameters<typeof pos>[0]) {
  const g = pos({ leader: L, ...p1 }, {});
  act(g, { type: 'attack', attacker: g.leader('p1'), target: g.leader('p2') });
  return g;
}

describe('ST38-001 [When Attacking]', () => {
  it('pay 1 card from hand: draw 1 (hand size unchanged, the paid card is in the trash)', () => {
    const g = leaderAttack({ hand: [VN.c3, VN.c4] });
    expect(kind(g)).toBe('optional');
    accept(g);
    choose(g, [g.find('p1', 'hand', VN.c3)]);
    expect(trash(g)).toEqual([VN.c3]);
    expect(hand(g).sort()).toEqual([VN.c4, VN.gordon].sort());
    expect(deck(g)).toHaveLength(9);
    endBattle(g);
  });

  it('"you may": declining changes nothing', () => {
    const g = leaderAttack({ hand: [VN.c3] });
    decline(g);
    expect(hand(g)).toEqual([VN.c3]);
    expect(trash(g)).toEqual([]);
    endBattle(g);
    expect(atMain(g)).toBe(true);
  });

  it('empty hand: the cost cannot be paid, no card is drawn', () => {
    const g = leaderAttack({ hand: [] });
    if (kind(g) === 'optional') {
      expect(g.legal().some((a) => a.type === 'optional' && a.accept)).toBe(false);
      decline(g);
    }
    endBattle(g);
    expect(hand(g)).toEqual([]);
    expect(deck(g)).toHaveLength(10);
  });
});

describe('ST38-001 [Activate: Main]', () => {
  const act1 = (g: ReturnType<typeof pos>, who: string) => {
    const l = g.leader('p1');
    act(g, { type: 'activate', card: l, ability: abilities(g, l)[0]! });
    if (kind(g) === 'optional') accept(g);
    if (kind(g) === 'choose') choose(g, [at(g, 'p1', 'characters', who)]);
  };

  it('K.O.s my own {Baroque Works} Character with base cost 3 or more, then draws 1', () => {
    const g = pos({ leader: L, characters: [BWI.c3] }, {});
    act1(g, BWI.c3);
    expect(chars(g)).toEqual([]);
    expect(trash(g)).toEqual([BWI.c3]);
    expect(hand(g)).toEqual([VN.gordon]);
  });

  it('only eligible Characters are offered: base cost 3 yes; cost 2 {Baroque Works} no; cost 3+ non-{Baroque Works} no', () => {
    const g = pos({ leader: L, characters: [BWI.c3, BWI.c2, VN.c4, BW.c4] }, {});
    const l = g.leader('p1');
    act(g, { type: 'activate', card: l, ability: abilities(g, l)[0]! });
    if (kind(g) === 'optional') accept(g);
    expect(kind(g)).toBe('choose');
    expect(offered(g)).toEqual([BWI.c3, BW.c4].sort());
  });

  it('a type that merely includes "Baroque Works" ({Former Baroque Works}) counts', () => {
    const g = pos({ leader: L, characters: [BW.formerC5] }, {});
    expect(abilities(g, g.leader('p1'))).toHaveLength(1);
    act1(g, BW.formerC5);
    expect(trash(g)).toEqual([BW.formerC5]);
    expect(hand(g)).toHaveLength(1);
  });

  it('no eligible Character (only a cost 2 {Baroque Works}): not offered', () => {
    const g = pos({ leader: L, characters: [BWI.c2, VN.c5] }, {});
    expect(abilities(g, g.leader('p1'))).toEqual([]);
  });

  it('no Characters at all: not offered', () => {
    const g = pos({ leader: L }, {});
    expect(abilities(g, g.leader('p1'))).toEqual([]);
  });

  it('[Once Per Turn]', () => {
    const g = pos({ leader: L, characters: [BWI.c3, BW.c4] }, {});
    act1(g, BWI.c3);
    expect(abilities(g, g.leader('p1'))).toEqual([]);
  });

  it("cannot target the opponent's Characters (K.O. 1 of YOUR Characters)", () => {
    const g = pos({ leader: L, characters: [BWI.c3] }, { characters: [BW.c4] });
    const l = g.leader('p1');
    act(g, { type: 'activate', card: l, ability: abilities(g, l)[0]! });
    if (kind(g) === 'optional') accept(g);
    // The only legal choice is my own Character: the engine may pick it itself.
    if (kind(g) === 'choose') expect(offered(g)).toEqual([BWI.c3]);
    if (kind(g) === 'choose') choose(g, [at(g, 'p1', 'characters', BWI.c3)]);
    expect(chars(g, 'p2')).toEqual([BW.c4]);
    expect(trash(g)).toEqual([BWI.c3]);
  });
});
