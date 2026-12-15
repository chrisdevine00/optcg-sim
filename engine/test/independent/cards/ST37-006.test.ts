/**
 * ST37-006 Portgas.D.Ace (Red Character, cost 8, 8000, no Counter, {Alabasta}/{Whitebeard Pirates}).
 * "[Blocker] [On Play] Give up to 1 of your opponent's Characters -3000 power during this turn."
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  at,
  atMain,
  blockWith,
  chars,
  choose,
  chooseNone,
  endTurn,
  kind,
  offered,
  playFromHand,
  pos,
  VN,
} from './helpers-st37-38.ts';

const A = 'ST37-006';

describe('ST37-006 Ace', () => {
  it('[On Play]: an opposing Character gets -3000 power this turn; only opposing Characters are offered', () => {
    const g = pos({ hand: [A], characters: [VN.c1] }, { characters: [VN.c3, VN.c4] });
    playFromHand(g, A);
    expect(kind(g)).toBe('choose');
    expect(offered(g)).toEqual([VN.c3, VN.c4].sort());
    choose(g, [at(g, 'p2', 'characters', VN.c4)]);
    expect(g.power(at(g, 'p2', 'characters', VN.c4))).toBe(3000);
    expect(g.power(at(g, 'p2', 'characters', VN.c3))).toBe(5000);
    expect(g.power(at(g, 'p1', 'characters', VN.c1))).toBe(3000);
  });

  it('the reduction lasts for this turn only', () => {
    const g = pos({ hand: [A] }, { characters: [VN.c3, VN.c4] });
    playFromHand(g, A);
    choose(g, [at(g, 'p2', 'characters', VN.c4)]);
    endTurn(g);
    expect(atMain(g, 'p2')).toBe(true);
    expect(g.power(at(g, 'p2', 'characters', VN.c4))).toBe(6000);
  });

  it('"up to 1": may choose nothing', () => {
    const g = pos({ hand: [A] }, { characters: [VN.c3, VN.c4] });
    playFromHand(g, A);
    chooseNone(g);
    expect(g.power(at(g, 'p2', 'characters', VN.c4))).toBe(6000);
    expect(chars(g, 'p1')).toEqual([A]);
  });

  it('no opposing Characters: nothing is asked', () => {
    const g = pos({ hand: [A], characters: [VN.c1] }, {});
    playFromHand(g, A);
    expect(atMain(g)).toBe(true);
  });

  it('[Blocker] works: Ace blocks a 7000 attacker and survives (8000 power)', () => {
    const g = pos({ characters: [A] }, { characters: [VN.c5] }, 'p2');
    act(g, { type: 'attack', attacker: at(g, 'p2', 'characters', VN.c5), target: g.leader('p1') });
    expect(
      g.legal().some((a) => a.type === 'block' && a.blocker === at(g, 'p1', 'characters', A)),
    ).toBe(true);
    blockWith(g, at(g, 'p1', 'characters', A));
    expect(chars(g, 'p1')).toEqual([A]);
    expect(g.zone('p1', 'life')).toHaveLength(3);
    // The blocker rested to block.
    expect(g.card(at(g, 'p1', 'characters', A)).rested).toBe(true);
  });
});
