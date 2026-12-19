/**
 * OP01-032 Ashura Doji (Green Character, cost 3, 4000, Counter +1000, Slash, {Land of Wano}/{The Akazaya Nine}).
 * "[DON!! x1] If your opponent has 2 or more rested Characters, this Character gains +2000 power."
 * (A given DON!! also adds its own +1000 during its owner's turn.)
 */
import { describe, expect, it } from 'vitest';
import { at, NF, pos, pw } from './helpers-op01-ind-g2.ts';

const D = 'OP01-032';
const rested = (card: string) => ({ card, rested: true });

describe('OP01-032 Ashura Doji', () => {
  it('1 DON!! and 2 rested opposing Characters: 4000 + 1000 (DON!!) + 2000 = 7000', () => {
    const g = pos(
      { characters: [{ card: D, don: 1 }] },
      { characters: [rested(NF.p4000), rested(NF.p5000)] },
    );
    expect(pw(g, at(g, 'p1', 'characters', D))).toBe(7000);
  });

  it('only 1 rested opposing Character: no bonus (4000 + 1000)', () => {
    const g = pos(
      { characters: [{ card: D, don: 1 }] },
      { characters: [rested(NF.p4000), NF.p5000] },
    );
    expect(pw(g, at(g, 'p1', 'characters', D))).toBe(5000);
  });

  it('2 opposing Characters of which only 1 is rested: no bonus', () => {
    const g = pos(
      { characters: [{ card: D, don: 1 }] },
      { characters: [NF.p4000, rested(NF.p5000)] },
    );
    expect(pw(g, at(g, 'p1', 'characters', D))).toBe(5000);
  });

  it('without any DON!! given the effect is off even with 2 rested opposing Characters (4000)', () => {
    const g = pos({ characters: [D] }, { characters: [rested(NF.p4000), rested(NF.p5000)] });
    expect(pw(g, at(g, 'p1', 'characters', D))).toBe(4000);
  });

  it('3 rested opposing Characters: still just +2000 (no stacking)', () => {
    const g = pos(
      { characters: [{ card: D, don: 1 }] },
      { characters: [rested(NF.p3000), rested(NF.p4000), rested(NF.p5000)] },
    );
    expect(pw(g, at(g, 'p1', 'characters', D))).toBe(7000);
  });

  it('[DON!! x1] is 1 or more: 2 DON!! given gives 4000 + 2000 + 2000 = 8000', () => {
    const g = pos(
      { characters: [{ card: D, don: 2 }] },
      { characters: [rested(NF.p4000), rested(NF.p5000)] },
    );
    expect(pw(g, at(g, 'p1', 'characters', D))).toBe(8000);
  });

  it('my own rested Characters do not count', () => {
    const g = pos(
      { characters: [{ card: D, don: 1 }, rested(NF.p4000), rested(NF.p5000)] },
      { characters: [NF.p3000] },
    );
    expect(pw(g, at(g, 'p1', 'characters', D))).toBe(5000);
  });

  it('the opponent’s rested Leader is not a Character: 1 rested Character + a rested Leader gives no bonus', () => {
    const g = pos(
      { characters: [{ card: D, don: 1 }] },
      { leader: { card: 'ST01-001', rested: true }, characters: [rested(NF.p4000), NF.p5000] },
    );
    expect(pw(g, at(g, 'p1', 'characters', D))).toBe(5000);
  });

  it('the condition is checked live: it applies on the opponent’s turn too (no [Your Turn] restriction), without the DON!! +1000', () => {
    const g = pos(
      { characters: [{ card: D, don: 1 }] },
      { characters: [rested(NF.p4000), rested(NF.p5000)] },
      'p2',
    );
    expect(pw(g, at(g, 'p1', 'characters', D))).toBe(6000);
  });
});
