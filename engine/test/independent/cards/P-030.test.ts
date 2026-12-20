/**
 * P-030 Jinbe (Blue Character, cost 4, 5000, Counter +1000, {Fish-Man}/{The Seven Warlords of the Sea}/{The Sun Pirates}).
 * "[On K.O.] Place up to 1 Character with a cost of 3 or less at the bottom of the owner's deck."
 */
import { describe, expect, it } from 'vitest';
import {
  AT,
  act,
  at,
  atMain,
  chars,
  choose,
  chooseNone,
  endBattle,
  kind,
  LD,
  lightning,
  offered,
  p2Attacks,
  pos,
  VN,
} from './helpers-st0109-ind-g7.ts';

const J = 'P-030';

/** p2's 12000 attacker K.O.s p1's rested Jinbe; the [On K.O.] choice is pending (or not asked). */
function jinbeDies(p1others: string[], p2others: string[]) {
  const g = pos(
    { characters: [{ card: J, rested: true }, ...p1others], deck: [VN.c1, VN.c1, VN.c1] },
    { characters: [VN.c10, ...p2others], deck: [VN.c2, VN.c2, VN.c2] },
    'p2',
  );
  p2Attacks(g, at(g, 'p2', 'characters', VN.c10), at(g, 'p1', 'characters', J));
  endBattle(g);
  return g;
}

describe('P-030 Jinbe', () => {
  it('[On K.O.] in battle: offers Characters of either side with cost 3 or less, not cost 4+', () => {
    const g = jinbeDies([VN.mohji, VN.c4], [VN.c3, VN.c5]);
    expect(chars(g, 'p1')).toEqual([VN.mohji, VN.c4]);
    expect(kind(g)).toBe('choose');
    expect(g.decider).toBe('p1');
    expect(offered(g)).toEqual([VN.c3, VN.mohji].sort());
  });

  it("an opponent's Character goes to the bottom of the opponent's deck", () => {
    const g = jinbeDies([], [VN.c3]);
    choose(g, [at(g, 'p2', 'characters', VN.c3)]);
    expect(chars(g, 'p2')).toEqual([VN.c10]);
    const deck = g.zone('p2', 'deck').map((c) => c.card);
    expect(deck).toEqual([VN.c2, VN.c2, VN.c2, VN.c3]);
    expect(g.zone('p2', 'trash')).toHaveLength(0);
  });

  it("one of your own Characters goes to the bottom of YOUR deck (the owner's deck)", () => {
    const g = jinbeDies([VN.mohji], []);
    choose(g, [at(g, 'p1', 'characters', VN.mohji)]);
    expect(chars(g, 'p1')).toEqual([]);
    expect(g.zone('p1', 'deck').map((c) => c.card)).toEqual([VN.c1, VN.c1, VN.c1, VN.mohji]);
  });

  it('cost 3 is the boundary: a cost 3 is offered, a cost 4 is not', () => {
    const g = jinbeDies([VN.c4], [VN.c3, VN.c4]);
    expect(offered(g)).toEqual([VN.c3]);
  });

  it('"up to 1": may choose nothing', () => {
    const g = jinbeDies([VN.mohji], [VN.c3]);
    chooseNone(g);
    expect(chars(g, 'p1')).toEqual([VN.mohji]);
    expect(chars(g, 'p2')).toEqual([VN.c10, VN.c3]);
    expect(atMain(g, 'p2')).toBe(true);
  });

  it('no Character with cost 3 or less: nothing is asked', () => {
    const g = jinbeDies([VN.c4], [VN.c5]);
    expect(atMain(g, 'p2')).toBe(true);
    expect(chars(g, 'p2')).toEqual([VN.c10, VN.c5]);
  });

  it('only one Character is moved even when several qualify', () => {
    const g = jinbeDies([VN.mohji], [VN.c3, VN.c2]);
    choose(g, [at(g, 'p2', 'characters', VN.c2)]);
    expect(chars(g, 'p2')).toEqual([VN.c10, VN.c3]);
    expect(chars(g, 'p1')).toEqual([VN.mohji]);
  });

  it('also fires when Jinbe is K.O.d by an opponent effect (OP09-077 Gum-Gum Lightning)', () => {
    const g = pos(
      { characters: [J, VN.mohji], deck: [VN.c1, VN.c1] },
      { leader: LD.kaido, hand: ['OP09-077'] },
      'p2',
    );
    lightning(g, at(g, 'p1', 'characters', J));
    expect(kind(g)).toBe('choose');
    expect(g.decider).toBe('p1');
    expect(offered(g)).toEqual([VN.mohji]);
    choose(g, [at(g, 'p1', 'characters', VN.mohji)]);
    expect(g.zone('p1', 'deck').map((c) => c.card)).toEqual([VN.c1, VN.c1, VN.mohji]);
  });

  it('does not fire when Jinbe is not K.O.d (a rested Jinbe survives a smaller attacker)', () => {
    const g = pos(
      { characters: [{ card: J, rested: true }, VN.mohji] },
      { characters: [VN.c1] },
      'p2',
    );
    p2Attacks(g, at(g, 'p2', 'characters', VN.c1), at(g, 'p1', 'characters', J));
    endBattle(g);
    expect(chars(g, 'p1')).toEqual([J, VN.mohji]);
    expect(atMain(g, 'p2')).toBe(true);
    void AT;
    void act;
  });
});
