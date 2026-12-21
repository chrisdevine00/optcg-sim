/**
 * EB03-034 Charlotte Linlin (Purple Character, cost 7, 7000, Counter +1000, {Rocks Pirates}).
 * "[On Play] Draw 1 card and place 1 card from your hand at the top of your deck. Then, add up to
 *  1 DON!! card from your DON!! deck and set it as active.
 *  [On K.O.] DON!! −1: Add up to 1 card from the top of your deck to the top of your Life cards."
 */
import { describe, expect, it } from 'vitest';
import { takeMost } from '../helpers.ts';
import {
  act,
  activeDon,
  at,
  atMain,
  choose,
  deck,
  endBattle,
  hand,
  kind,
  LD,
  offered,
  playFromHand,
  pos,
  type Side,
  restedDon,
  settleYes,
  VN,
} from './helpers-held-ind-gA.ts';
import { queries } from '@optcg/engine';

const LIN = 'EB03-034';
const D1 = 'OP01-023';
const D2 = 'OP01-018';
const DECK = [D1, D2, ...Array.from({ length: 8 }, () => VN.gordon)];
const life = (g: ReturnType<typeof pos>) => g.zone('p1', 'life').map((c) => c.card);

/** Play Linlin with 9 active DON!! (one left in the DON!! deck); stops at the "place 1 card" pick. */
function play(extra: Side = {}) {
  const g = pos(
    { hand: [LIN, VN.c2, VN.c3], deck: DECK, costArea: { active: 9, rested: 0 }, ...extra },
    {},
  );
  playFromHand(g, LIN);
  return g;
}

describe('EB03-034 Charlotte Linlin: [On Play]', () => {
  it('draws 1 card, then places 1 card from hand on top of the deck', () => {
    const g = play();
    // Hand: the two cards left plus the drawn D1.
    expect(hand(g)).toEqual([VN.c2, VN.c3, D1]);
    expect(kind(g)).toBe('choose');
    expect(offered(g)).toEqual([VN.c2, VN.c3, D1].sort());
    choose(g, [at(g, 'p1', 'hand', VN.c3)]);
    expect(hand(g)).toEqual([VN.c2, D1]);
    expect(deck(g)).toHaveLength(9 + 1);
    expect(deck(g)[0]).toBe(VN.c3);
    expect(deck(g)[1]).toBe(D2);
  });

  it('the placed card is on top (the next draw gives it back); the drawn card may be placed', () => {
    const g = play();
    choose(g, [at(g, 'p1', 'hand', D1)]);
    expect(deck(g)[0]).toBe(D1);
    expect(hand(g)).toEqual([VN.c2, VN.c3]);
    expect(deck(g)).toHaveLength(10);
  });

  it('then adds 1 DON!! from the DON!! deck, set as active', () => {
    const g = play();
    // 9 active, 7 paid (rested), 2 active left.
    choose(g, [at(g, 'p1', 'hand', VN.c3)]);
    takeMost(g);
    expect(atMain(g)).toBe(true);
    expect(restedDon(g, 'p1')).toBe(7);
    expect(activeDon(g, 'p1')).toBe(3);
    expect(queries.don(g.state, 'p1').deck).toBe(0);
  });

  it('with an empty DON!! deck nothing is added', () => {
    const g = pos({ hand: [LIN, VN.c2], deck: DECK, costArea: { active: 10, rested: 0 } }, {});
    playFromHand(g, LIN);
    choose(g, [at(g, 'p1', 'hand', VN.c2)]);
    takeMost(g);
    expect(atMain(g)).toBe(true);
    expect(activeDon(g, 'p1')).toBe(3);
    expect(restedDon(g, 'p1')).toBe(7);
  });
});

describe('EB03-034 Charlotte Linlin: [On K.O.]', () => {
  /** Linlin rested on p1's side; p2's 8000 Thatch attacks it (a battle K.O.). */
  function battleKo(p1: Side = {}) {
    const g = pos(
      {
        characters: [{ card: LIN, rested: true }],
        deck: DECK,
        costArea: { active: 5, rested: 0 },
        ...p1,
      },
      { characters: [VN.c6] },
      'p2',
    );
    act(g, {
      type: 'attack',
      attacker: at(g, 'p2', 'characters', VN.c6),
      target: at(g, 'p1', 'characters', LIN),
    });
    endBattle(g);
    return g;
  }

  it('DON!! -1: adds the top card of the deck to the top of your Life', () => {
    const g = battleKo();
    expect(g.zone('p1', 'characters')).toHaveLength(0);
    expect(kind(g)).toBe('optional');
    settleYes(g, 'p1');
    expect(life(g)).toEqual([D1, VN.mohji, VN.mohji, VN.mohji]);
    expect(deck(g)).toHaveLength(9);
    expect(deck(g)[0]).toBe(D2);
    // The DON!! went back to the DON!! deck: 5 - 1 = 4 on the field.
    expect(activeDon(g, 'p1') + restedDon(g, 'p1')).toBe(4);
  });

  it('declining the "DON!! -1" cost: no Life added and no DON!! returned', () => {
    const g = battleKo();
    act(g, { type: 'optional', accept: false });
    expect(life(g)).toEqual([VN.mohji, VN.mohji, VN.mohji]);
    expect(deck(g)).toHaveLength(10);
    expect(activeDon(g, 'p1')).toBe(5);
  });

  it('with no DON!! on the field the cost cannot be paid: no Life added', () => {
    const g = battleKo({ costArea: { active: 0, rested: 0 } });
    if (kind(g) === 'optional') {
      expect(g.legal().some((a) => a.type === 'optional' && a.accept)).toBe(false);
      act(g, { type: 'optional', accept: false });
    }
    expect(life(g)).toEqual([VN.mohji, VN.mohji, VN.mohji]);
    expect(deck(g)).toHaveLength(10);
  });

  it("also fires when an opponent's effect K.O.s it (OP10-019 Divine Departure: 8000 or less)", () => {
    const g = pos(
      { characters: [LIN], deck: DECK, costArea: { active: 5, rested: 0 } },
      { leader: LD.luffy, hand: ['OP10-019'] },
      'p2',
    );
    playFromHand(g, 'OP10-019');
    settleYes(g, 'p2');
    expect(g.zone('p1', 'characters')).toHaveLength(0);
    expect(g.decider).toBe('p1');
    settleYes(g, 'p1');
    expect(life(g)).toEqual([D1, VN.mohji, VN.mohji, VN.mohji]);
  });

  it('[On K.O.] does not fire when it survives (a 3000 attacker cannot K.O. 7000 power)', () => {
    const g = pos(
      { characters: [{ card: LIN, rested: true }], deck: DECK, costArea: { active: 5, rested: 0 } },
      { characters: [VN.c3] },
      'p2',
    );
    act(g, {
      type: 'attack',
      attacker: at(g, 'p2', 'characters', VN.c3),
      target: at(g, 'p1', 'characters', LIN),
    });
    endBattle(g);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([LIN]);
    expect(life(g)).toEqual([VN.mohji, VN.mohji, VN.mohji]);
    expect(deck(g)).toHaveLength(10);
  });
});
