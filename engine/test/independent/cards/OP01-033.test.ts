/**
 * OP01-033 Izo (Green Character, cost 3, 3000, Counter +2000, Ranged, {Former Whitebeard Pirates}/{Land of Wano}).
 * "[On Play] Rest up to 1 of your opponent's Characters with a cost of 4 or less."
 */
import { describe, expect, it } from 'vitest';
import {
  at,
  choices,
  choose,
  chooseNone,
  donOf,
  kind,
  NF,
  playFromHand,
  pos,
  restedOf,
  SC1,
} from './helpers-op01-ind-g2.ts';

const I = 'OP01-033';

const play = (p2chars: string[], p1: object = {}) => {
  const g = pos({ hand: [I], ...p1 }, { characters: p2chars });
  playFromHand(g, I);
  return g;
};

describe('OP01-033 Izo', () => {
  it('[On Play]: rests an opposing Character with cost 4 (Hajrudin)', () => {
    const g = play([SC1.c4]);
    const t = at(g, 'p2', 'characters', SC1.c4);
    choose(g, [t]);
    expect(restedOf(g, t)).toBe(true);
  });

  it('cost 1 and cost 3 are fine too', () => {
    const g = play([SC1.c1, SC1.c3]);
    const [a, b] = [at(g, 'p2', 'characters', SC1.c1), at(g, 'p2', 'characters', SC1.c3)];
    expect(choices(g).sort()).toEqual([a, b].sort());
    choose(g, [b]);
    expect(restedOf(g, b)).toBe(true);
    expect(restedOf(g, a)).toBe(false);
  });

  it('a cost 5 and a cost 6 Character are not offered', () => {
    const g = play([SC1.c4, SC1.c5, SC1.c6]);
    expect(choices(g)).toEqual([at(g, 'p2', 'characters', SC1.c4)]);
  });

  it('"up to 1": exactly one Character is rested even if two qualify', () => {
    const g = play([SC1.c2, SC1.c3]);
    const [a, b] = [at(g, 'p2', 'characters', SC1.c2), at(g, 'p2', 'characters', SC1.c3)];
    choose(g, [a]);
    expect(restedOf(g, a)).toBe(true);
    expect(restedOf(g, b)).toBe(false);
  });

  it('"up to 1": choosing nobody rests nothing', () => {
    const g = play([SC1.c2]);
    chooseNone(g);
    expect(restedOf(g, at(g, 'p2', 'characters', SC1.c2))).toBe(false);
  });

  it('only the opponent’s Characters: not their Leader, not my own Characters', () => {
    const g = play([SC1.c2], { characters: [NF.p3000] });
    expect(choices(g)).toEqual([at(g, 'p2', 'characters', SC1.c2)]);
  });

  it('with no qualifying Character nothing is asked and Izo simply enters play', () => {
    const g = play([SC1.c5]);
    expect(kind(g)).toBe('main');
    expect(restedOf(g, at(g, 'p2', 'characters', SC1.c5))).toBe(false);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([I]);
  });

  it('once rested, the Character becomes a legal attack target for my Characters', () => {
    const g = pos({ hand: [I], characters: [{ card: NF.p5000 }] }, { characters: [SC1.c4] });
    playFromHand(g, I);
    const t = at(g, 'p2', 'characters', SC1.c4);
    choose(g, [t]);
    const attackers = g.legal().filter((a) => a.type === 'attack' && a.target === t);
    expect(attackers.length).toBeGreaterThan(0);
  });

  it('it costs 3 DON!!', () => {
    const g = play([]);
    expect(donOf(g, 'p1')).toMatchObject({ active: 7, rested: 3 });
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([I]);
  });
});
