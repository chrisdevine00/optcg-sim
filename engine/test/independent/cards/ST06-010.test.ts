/**
 * ST06-010 Helmeppo (Black Character, cost 2, 3000, Counter +1000, {Navy}).
 * "[On Play] Give up to 1 of your opponent's Characters -3 cost during this turn."
 */
import { describe, expect, it } from 'vitest';
import {
  at,
  atMain,
  choose,
  chooseNone,
  endTurn,
  kind,
  offered,
  playFromHand,
  pos,
  VN,
} from './helpers-st0109-ind-g4.ts';

const U = 'ST06-010';

function played(opp: string[] = [VN.c5, VN.c3], mineChars: string[] = []) {
  const g = pos({ hand: [U], characters: mineChars }, { characters: opp });
  playFromHand(g, U);
  return g;
}

describe('ST06-010 Helmeppo', () => {
  it('[On Play]: the chosen opponent Character gets -3 cost (5 becomes 2)', () => {
    const g = played();
    choose(g, [at(g, 'p2', 'characters', VN.c5)]);
    expect(g.card(at(g, 'p2', 'characters', VN.c5)).cost).toBe(2);
    expect(g.card(at(g, 'p2', 'characters', VN.c3)).cost).toBe(3);
  });

  it('only 1 Character is affected; all opponent Characters are offered, mine are not', () => {
    const g = played([VN.c5, VN.c3], [VN.c4]);
    expect(offered(g)).toEqual([VN.c3, VN.c5].sort());
    choose(g, [at(g, 'p2', 'characters', VN.c3)]);
    expect(g.card(at(g, 'p2', 'characters', VN.c5)).cost).toBe(5);
    expect(g.card(at(g, 'p1', 'characters', VN.c4)).cost).toBe(4);
  });

  it('"up to 1": may choose nothing', () => {
    const g = played();
    chooseNone(g);
    expect(g.card(at(g, 'p2', 'characters', VN.c5)).cost).toBe(5);
    expect(atMain(g)).toBe(true);
  });

  it('-3 on a cost-3 Character leaves cost 0; on a cost-2 Character it does not go below 0', () => {
    const g = played([VN.c3, VN.c2]);
    choose(g, [at(g, 'p2', 'characters', VN.c3)]);
    expect(g.card(at(g, 'p2', 'characters', VN.c3)).cost).toBe(0);
    const h = played([VN.c2]);
    choose(h, [at(h, 'p2', 'characters', VN.c2)]);
    expect(h.card(at(h, 'p2', 'characters', VN.c2)).cost).toBe(0);
  });

  it('"during this turn": the cost returns to 5 on the next turn', () => {
    const g = played();
    const t = at(g, 'p2', 'characters', VN.c5);
    choose(g, [t]);
    endTurn(g);
    expect(g.card(t).cost).toBe(5);
  });

  it('with no opponent Character there is nothing to choose', () => {
    const g = played([]);
    if (kind(g) === 'choose') chooseNone(g);
    expect(atMain(g)).toBe(true);
  });

  it('does not fire when Helmeppo is already on the field (only [On Play])', () => {
    const g = pos({ characters: [U] }, { characters: [VN.c5] });
    expect(kind(g)).toBe('main');
    expect(g.card(at(g, 'p2', 'characters', VN.c5)).cost).toBe(5);
  });
});
