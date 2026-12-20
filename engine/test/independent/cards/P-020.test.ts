/**
 * P-020 Helmeppo (Red Character, cost 1, 2000, Counter +1000, {FILM}/{Navy}).
 * "[On Play] Up to 1 of your Leader or Character cards gains +1000 power during this turn."
 */
import { describe, expect, it } from 'vitest';
import {
  at,
  atMain,
  choose,
  chooseNone,
  endTurn,
  kind,
  playFromHand,
  pos,
  VN,
  act,
} from './helpers-st0109-ind-g7.ts';
import { choices } from './kit.ts';

const H = 'P-020';

function play(p1: Parameters<typeof pos>[0] = {}, p2: Parameters<typeof pos>[1] = {}) {
  const g = pos({ hand: [H], ...p1 }, p2);
  playFromHand(g, H);
  return g;
}

describe('P-020 Helmeppo', () => {
  it('offers its own Leader and Characters (itself included), not the opponent side', () => {
    const g = play({ characters: [VN.c2] }, { characters: [VN.c3] });
    expect(kind(g)).toBe('choose');
    const offeredIds = choices(g).sort();
    expect(offeredIds).toEqual(
      [g.leader('p1'), at(g, 'p1', 'characters', VN.c2), at(g, 'p1', 'characters', H)].sort(),
    );
  });

  it('+1000 on the Leader (5000 -> 6000)', () => {
    const g = play({}, {});
    choose(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(6000);
    expect(atMain(g, 'p1')).toBe(true);
  });

  it('+1000 on another Character (4000 -> 5000), others unchanged', () => {
    const g = play({ characters: [VN.c2, VN.c2] }, {});
    choose(g, [at(g, 'p1', 'characters', VN.c2, 0)]);
    expect(g.power(at(g, 'p1', 'characters', VN.c2, 0))).toBe(5000);
    expect(g.power(at(g, 'p1', 'characters', VN.c2, 1))).toBe(4000);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('may target itself (2000 -> 3000)', () => {
    const g = play({}, {});
    choose(g, [at(g, 'p1', 'characters', H)]);
    expect(g.power(at(g, 'p1', 'characters', H))).toBe(3000);
  });

  it('"up to 1": may choose nothing', () => {
    const g = play({}, {});
    chooseNone(g);
    expect(g.power(g.leader('p1'))).toBe(5000);
    expect(g.power(at(g, 'p1', 'characters', H))).toBe(2000);
  });

  it('the opponent Leader and Characters are not changed', () => {
    const g = play({}, { characters: [VN.c3] });
    choose(g, [g.leader('p1')]);
    expect(g.power(g.leader('p2'))).toBe(5000);
    expect(g.power(at(g, 'p2', 'characters', VN.c3))).toBe(5000);
  });

  it('+1000 lasts only this turn', () => {
    const g = play({}, {});
    choose(g, [g.leader('p1')]);
    endTurn(g);
    endTurn(g);
    expect(g.decider).toBe('p1');
    expect(g.power(g.leader('p1'))).toBe(5000);
    void act;
  });
});
