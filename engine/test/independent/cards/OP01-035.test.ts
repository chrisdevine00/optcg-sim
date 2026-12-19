/**
 * OP01-035 Okiku (Green Character, cost 3, 5000, Slash, {Land of Wano}/{The Akazaya Nine}).
 * "[DON!! x1] [When Attacking] [Once Per Turn] Rest up to 1 of your opponent's Characters with a cost of 5 or less."
 * Official Q&A (the [When Attacking] resolves after the attack target is declared): the Character it rests cannot
 * become the attack target of this attack.
 */
import { describe, expect, it } from 'vitest';
import { attackTargets } from '../helpers.ts';
import {
  at,
  attack,
  choices,
  choose,
  chooseNone,
  endBattle,
  kind,
  NF,
  pos,
  restedOf,
  SC1,
} from './helpers-op01-ind-g2.ts';

const O = 'OP01-035';
const K = 'OP01-040';

function swing(don: number, p2chars: string[]) {
  const g = pos({ characters: [{ card: O, don }] }, { characters: p2chars });
  attack(g, at(g, 'p1', 'characters', O), g.leader('p2'));
  return g;
}

describe('OP01-035 Okiku', () => {
  it('with 1 DON!!, attacking rests an opposing Character with cost 5 (Kingdew)', () => {
    const g = swing(1, [SC1.c5]);
    const t = at(g, 'p2', 'characters', SC1.c5);
    choose(g, [t]);
    expect(restedOf(g, t)).toBe(true);
  });

  it('without a DON!! given the effect does not fire (no decision)', () => {
    const g = swing(0, [SC1.c4]);
    expect(kind(g)).not.toBe('choose');
    expect(restedOf(g, at(g, 'p2', 'characters', SC1.c4))).toBe(false);
  });

  it('[DON!! x1] is 1 or more: 2 DON!! given also fires', () => {
    const g = swing(2, [SC1.c4]);
    expect(kind(g)).toBe('choose');
  });

  it('cost 6 is not offered; cost 1 to 5 are', () => {
    const g = swing(1, [SC1.c1, SC1.c5, SC1.c6]);
    expect(choices(g).sort()).toEqual(
      [at(g, 'p2', 'characters', SC1.c1), at(g, 'p2', 'characters', SC1.c5)].sort(),
    );
  });

  it('"up to 1": a single Character is rested even when two qualify', () => {
    const g = swing(1, [SC1.c3, SC1.c4]);
    const [a, b] = [at(g, 'p2', 'characters', SC1.c3), at(g, 'p2', 'characters', SC1.c4)];
    choose(g, [a]);
    expect(restedOf(g, a)).toBe(true);
    expect(restedOf(g, b)).toBe(false);
  });

  it('"up to 1": choosing nobody rests nothing', () => {
    const g = swing(1, [SC1.c3]);
    chooseNone(g);
    expect(restedOf(g, at(g, 'p2', 'characters', SC1.c3))).toBe(false);
  });

  it('only the opponent’s Characters are offered (not their Leader, not my other Characters)', () => {
    const g = pos({ characters: [{ card: O, don: 1 }, NF.p3000] }, { characters: [SC1.c3] });
    attack(g, at(g, 'p1', 'characters', O), g.leader('p2'));
    expect(choices(g)).toEqual([at(g, 'p2', 'characters', SC1.c3)]);
  });

  it('Q&A: the attack is already aimed at the Leader; the Character it rests does not become the target', () => {
    const g = swing(1, [SC1.c3]);
    const t = at(g, 'p2', 'characters', SC1.c3);
    expect(attackTargets(g, at(g, 'p1', 'characters', O))).not.toContain(t);
    choose(g, [t]);
    endBattle(g);
    // The 5000 + 1000 attacker hit the 5000 Leader: 3 Life to 2, and the rested Character took nothing.
    expect(g.life('p2')).toBe(2);
    expect(at(g, 'p2', 'characters', SC1.c3)).toBeTruthy();
  });

  it('it also fires when Okiku attacks a rested Character', () => {
    const g = pos(
      { characters: [{ card: O, don: 1 }] },
      { characters: [{ card: SC1.c1, rested: true }, SC1.c4] },
    );
    attack(g, at(g, 'p1', 'characters', O), at(g, 'p2', 'characters', SC1.c1));
    expect(kind(g)).toBe('choose');
    choose(g, [at(g, 'p2', 'characters', SC1.c4)]);
    expect(restedOf(g, at(g, 'p2', 'characters', SC1.c4))).toBe(true);
  });

  it('[Once Per Turn]: after Kin’emon sets Okiku active again, her second attack does not rest anything', () => {
    const g = pos(
      {
        characters: [
          { card: O, don: 1 },
          { card: K, don: 1 },
        ],
      },
      { characters: [SC1.c2, SC1.c3] },
    );
    const okiku = at(g, 'p1', 'characters', O);
    attack(g, okiku, g.leader('p2'));
    choose(g, [at(g, 'p2', 'characters', SC1.c2)]);
    endBattle(g);
    // Kin'emon attacks and sets Okiku (an Akazaya Nine Character with cost 3) active again.
    attack(g, at(g, 'p1', 'characters', K), g.leader('p2'));
    choose(g, [okiku]);
    endBattle(g);
    expect(restedOf(g, okiku)).toBe(false);
    attack(g, okiku, g.leader('p2'));
    expect(kind(g)).not.toBe('choose');
    expect(restedOf(g, at(g, 'p2', 'characters', SC1.c3))).toBe(false);
  });
});
