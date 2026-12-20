/**
 * P-017 Trafalgar Law (Red Character, cost 4, 5000, Counter +1000, {FILM}/{Heart Pirates}/{Supernovas}).
 * "[On Play] Give up to 1 of your opponent's Characters −2000 power during this turn."
 */
import { describe, expect, it } from 'vitest';
import {
  at,
  atMain,
  choose,
  chooseNone,
  endBattle,
  endTurn,
  kind,
  offered,
  playFromHand,
  pos,
  VN,
  act,
} from './helpers-st0109-ind-g7.ts';

const LAW = 'P-017';

function play(p1: Parameters<typeof pos>[0] = {}, p2: Parameters<typeof pos>[1] = {}) {
  const g = pos({ hand: [LAW], ...p1 }, p2);
  playFromHand(g, LAW);
  return g;
}

describe('P-017 Trafalgar Law', () => {
  it('[On Play] offers the opponent Characters only, not its own side', () => {
    const g = play({ characters: [VN.c2] }, { characters: [VN.c3, VN.c4] });
    expect(kind(g)).toBe('choose');
    expect(offered(g)).toEqual([VN.c3, VN.c4].sort());
  });

  it('gives the chosen Character -2000 power (5000 -> 3000)', () => {
    const g = play({}, { characters: [VN.c3, VN.c4] });
    choose(g, [at(g, 'p2', 'characters', VN.c3)]);
    expect(g.power(at(g, 'p2', 'characters', VN.c3))).toBe(3000);
    expect(g.power(at(g, 'p2', 'characters', VN.c4))).toBe(6000);
    expect(atMain(g, 'p1')).toBe(true);
  });

  it('does not touch the opponent Leader or its own power', () => {
    const g = play({}, { characters: [VN.c3] });
    choose(g, [at(g, 'p2', 'characters', VN.c3)]);
    expect(g.power(g.leader('p2'))).toBe(5000);
    expect(g.power(at(g, 'p1', 'characters', LAW))).toBe(5000);
  });

  it('"up to 1": the player may choose nothing', () => {
    const g = play({}, { characters: [VN.c3] });
    chooseNone(g);
    expect(g.power(at(g, 'p2', 'characters', VN.c3))).toBe(5000);
    expect(atMain(g, 'p1')).toBe(true);
  });

  it('only one Character is affected even when several are available', () => {
    const g = play({}, { characters: [VN.c3, VN.c3] });
    choose(g, [at(g, 'p2', 'characters', VN.c3, 0)]);
    expect(g.power(at(g, 'p2', 'characters', VN.c3, 0))).toBe(3000);
    expect(g.power(at(g, 'p2', 'characters', VN.c3, 1))).toBe(5000);
  });

  it('no opponent Character: nothing is asked and play continues', () => {
    const g = play({ characters: [VN.c2] }, {});
    expect(atMain(g, 'p1')).toBe(true);
    expect(g.power(at(g, 'p1', 'characters', VN.c2))).toBe(4000);
  });

  it('the reduction lasts the turn and is gone on the opponent turn', () => {
    const g = play({}, { characters: [VN.c3] });
    choose(g, [at(g, 'p2', 'characters', VN.c3)]);
    endTurn(g);
    expect(g.decider).toBe('p2');
    expect(g.power(at(g, 'p2', 'characters', VN.c3))).toBe(5000);
  });

  it('a rested 5000 Character reduced to 3000 is K.O.d by a 4000 attacker (it would have held at 5000)', () => {
    const g = pos(
      { hand: [LAW], characters: [VN.c2] },
      { characters: [{ card: VN.c3, rested: true }] },
    );
    playFromHand(g, LAW);
    choose(g, [at(g, 'p2', 'characters', VN.c3)]);
    act(g, {
      type: 'attack',
      attacker: at(g, 'p1', 'characters', VN.c2),
      target: at(g, 'p2', 'characters', VN.c3),
    });
    endBattle(g);
    expect(g.zone('p2', 'characters')).toHaveLength(0);
  });
});
