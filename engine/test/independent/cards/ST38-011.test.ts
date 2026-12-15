/**
 * ST38-011 Mr.3(Galdino) (Black Character, cost 3, 2000, Counter +2000, {Baroque Works}).
 * "[On Play] Draw 1 card and trash 1 card from your hand.
 *  [On K.O.] K.O. up to 1 of your opponent's Characters with a cost of 2 or less."
 */
import { describe, expect, it } from 'vitest';
import { lightning } from './op18/kit-c.ts';
import {
  act,
  at,
  atMain,
  chars,
  choose,
  chooseNone,
  deck,
  endBattle,
  hand,
  kind,
  LD,
  offered,
  playFromHand,
  pos,
  trash,
  VN,
} from './helpers-st37-38.ts';

const G = 'ST38-011';

describe('ST38-011 [On Play]', () => {
  it('draws 1, then the player trashes 1 card of their choice from hand', () => {
    const g = pos({ hand: [G, VN.c3, VN.c4] }, {});
    playFromHand(g, G);
    expect(hand(g)).toHaveLength(3);
    expect(deck(g)).toHaveLength(9);
    expect(kind(g)).toBe('choose');
    expect(g.decider).toBe('p1');
    choose(g, [g.find('p1', 'hand', VN.c4)]);
    expect(trash(g)).toEqual([VN.c4]);
    expect(hand(g)).toHaveLength(2);
    expect(atMain(g)).toBe(true);
  });

  it('with an otherwise empty hand: the drawn card is the one trashed', () => {
    const g = pos({ hand: [G] }, {});
    playFromHand(g, G);
    if (kind(g) === 'choose') choose(g, [g.zone('p1', 'hand')[0]!.instance]);
    expect(hand(g)).toEqual([]);
    expect(trash(g)).toEqual([VN.gordon]);
  });
});

describe('ST38-011 [On K.O.]', () => {
  function ko() {
    const g = pos(
      { characters: [{ card: G, rested: true }] },
      { characters: [VN.c3, VN.c1, VN.c2, VN.c4] },
      'p2',
    );
    act(g, {
      type: 'attack',
      attacker: at(g, 'p2', 'characters', VN.c3),
      target: at(g, 'p1', 'characters', G),
    });
    endBattle(g);
    return g;
  }

  it("K.O.'d in battle: offers cost 2 or less (2 yes, 3 no)", () => {
    const g = ko();
    expect(kind(g)).toBe('choose');
    expect(g.decider).toBe('p1');
    // The attacker itself (cost 3) is excluded, as are other cost 3 or more.
    expect(offered(g)).toEqual([VN.c1, VN.c2].sort());
  });

  it('K.O.s the chosen Character', () => {
    const g = ko();
    choose(g, [at(g, 'p2', 'characters', VN.c2)]);
    expect(chars(g, 'p2').sort()).toEqual([VN.c1, VN.c3, VN.c4].sort());
    expect(trash(g, 'p2')).toEqual([VN.c2]);
  });

  it('"up to 1": may K.O. nothing', () => {
    const g = ko();
    chooseNone(g);
    expect(chars(g, 'p2')).toHaveLength(4);
  });

  it('no Character with cost 2 or less: nothing is asked', () => {
    const g = pos(
      { characters: [{ card: G, rested: true }] },
      { characters: [VN.c3, VN.c4] },
      'p2',
    );
    act(g, {
      type: 'attack',
      attacker: at(g, 'p2', 'characters', VN.c3),
      target: at(g, 'p1', 'characters', G),
    });
    endBattle(g);
    expect(atMain(g, 'p2')).toBe(true);
  });

  it("by an opponent's effect: also fires", () => {
    const g = pos(
      { characters: [G] },
      { leader: LD.kaido, hand: ['OP09-077'], characters: [VN.c1] },
      'p2',
    );
    lightning(g, at(g, 'p1', 'characters', G));
    expect(kind(g)).toBe('choose');
    choose(g, [at(g, 'p2', 'characters', VN.c1)]);
    expect(chars(g, 'p2')).toEqual([]);
  });
});
