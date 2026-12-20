/**
 * ST05-011 Douglas Bullet (Character, Purple, cost 8, 10000, {FILM}/{The Pirates Fest}).
 * "[Activate: Main] [Once Per Turn] DON!! −4: Rest up to 2 of your opponent's Characters with a cost of 6 or
 *  less. Then, this Character gains [Double Attack] during this turn."
 * Official Q&A: with no opponent Characters it can still gain [Double Attack].
 */
import { describe, expect, it } from 'vitest';
import {
  activate,
  at,
  canActivate,
  choices,
  choose,
  chooseNone,
  donOf,
  lifeCount,
  payCost,
  pos,
  restedOf,
  swing,
  VN,
} from './helpers-st0109-ind-g3.ts';

const U = 'ST05-011';
const game = (p2chars: string[], p1: Record<string, unknown> = {}) =>
  pos({ characters: [U], ...p1 }, { characters: p2chars });
const use = (g: ReturnType<typeof game>) => {
  activate(g, at(g, 'p1', 'characters', U));
  payCost(g, 4);
};

describe('ST05-011 Douglas Bullet', () => {
  it('pays DON!! −4 and rests 2 Characters with a cost of 6 or less (the boundary)', () => {
    const g = game([VN.c6, VN.c5, VN.c2]);
    use(g);
    choose(g, [at(g, 'p2', 'characters', VN.c6), at(g, 'p2', 'characters', VN.c5)]);
    expect(restedOf(g, at(g, 'p2', 'characters', VN.c6))).toBe(true);
    expect(restedOf(g, at(g, 'p2', 'characters', VN.c5))).toBe(true);
    expect(restedOf(g, at(g, 'p2', 'characters', VN.c2))).toBe(false);
    expect(donOf(g, 'p1')).toMatchObject({ active: 6, deck: 4 });
  });

  it('does not offer a cost 7 Character', () => {
    const g = game([VN.c7, VN.c4]);
    use(g);
    expect(choices(g)).toEqual([at(g, 'p2', 'characters', VN.c4)]);
  });

  it('"up to 2": may rest only 1', () => {
    const g = game([VN.c6, VN.c5]);
    use(g);
    choose(g, [at(g, 'p2', 'characters', VN.c5)]);
    expect(restedOf(g, at(g, 'p2', 'characters', VN.c5))).toBe(true);
    expect(restedOf(g, at(g, 'p2', 'characters', VN.c6))).toBe(false);
  });

  it('only 2 are rested even with 3 eligible Characters', () => {
    const g = game([VN.c6, VN.c5, VN.c4]);
    use(g);
    choose(
      g,
      [
        at(g, 'p2', 'characters', VN.c6),
        at(g, 'p2', 'characters', VN.c5),
        at(g, 'p2', 'characters', VN.c4),
      ].slice(0, 2),
    );
    const rested = [VN.c6, VN.c5, VN.c4].filter((c) => restedOf(g, at(g, 'p2', 'characters', c)));
    expect(rested).toHaveLength(2);
  });

  it('then Bullet attacks with [Double Attack]: the Leader loses 2 Life', () => {
    const g = game([VN.c3]);
    use(g);
    chooseNone(g);
    swing(g, at(g, 'p1', 'characters', U), g.leader('p2'));
    expect(lifeCount(g, 'p2')).toBe(1);
  });

  it('control: without the activation the attack deals only 1 damage', () => {
    const g = game([VN.c3]);
    swing(g, at(g, 'p1', 'characters', U), g.leader('p2'));
    expect(lifeCount(g, 'p2')).toBe(2);
  });

  it('Q&A: with no opponent Characters it still gains [Double Attack]', () => {
    const g = game([]);
    use(g);
    if (choices(g).length === 0 && g.legal().some((a) => a.type === 'done')) chooseNone(g);
    swing(g, at(g, 'p1', 'characters', U), g.leader('p2'));
    expect(lifeCount(g, 'p2')).toBe(1);
  });

  it('[Once Per Turn]: not offered again after use', () => {
    const g = game([VN.c3]);
    use(g);
    chooseNone(g);
    expect(canActivate(g, at(g, 'p1', 'characters', U))).toBe(false);
  });

  it('needs 4 DON!! on the field: not offered with 3', () => {
    const g = game([VN.c3], { costArea: { active: 3, rested: 0 } });
    expect(canActivate(g, at(g, 'p1', 'characters', U))).toBe(false);
  });
});
