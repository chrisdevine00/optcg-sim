/**
 * P-035 Monkey.D.Luffy (Black Character, cost 6, 6000, no Counter, Strike, {Straw Hat Crew}).
 * "[DON!! x1] [When Attacking] You may trash 1 card from your hand: K.O. up to 1 of your
 * opponent's Characters with a cost of 0."
 * No printed Character has cost 0, so the target is made by ST06-008 Hina's -4 cost.
 */
import { describe, expect, it } from 'vitest';
import {
  accept,
  at,
  attackLeader,
  atMain,
  choose,
  chooseNone,
  chars,
  decline,
  endBattle,
  hand,
  isLegal,
  HINA,
  kind,
  offered,
  playFromHand,
  pos,
  trash,
  VN,
} from './helpers-st0109-ind-g7.ts';
import { payWith } from './kit.ts';

const L = 'P-035';

/**
 * p1 plays Hina (cost 3) giving the cost 1 Mohji -4 cost (so it costs 0), then Luffy with `don`
 * DON!! attacks the Leader. `hand` is what stays in p1's hand besides Hina.
 */
function swing(don: number, keep: string[], opp: string[] = [VN.mohji]) {
  const g = pos(
    {
      characters: [{ card: L, don }],
      hand: [HINA, ...keep],
      costArea: { active: 10 - don, rested: 0 },
    },
    { characters: opp },
  );
  playFromHand(g, HINA);
  choose(g, [at(g, 'p2', 'characters', VN.mohji)]);
  attackLeader(g, at(g, 'p1', 'characters', L));
  return g;
}

describe('P-035 Monkey.D.Luffy', () => {
  it('with 1 DON!! the attack offers to trash a card; accepting K.O.s the cost 0 Character', () => {
    const g = swing(1, [VN.c2]);
    expect(kind(g)).toBe('optional');
    accept(g);
    payWith(g, [at(g, 'p1', 'hand', VN.c2)]);
    if (kind(g) === 'choose') choose(g, [at(g, 'p2', 'characters', VN.mohji)]);
    expect(chars(g, 'p2')).toEqual([]);
    expect(trash(g, 'p2')).toEqual([VN.mohji]);
    expect(trash(g, 'p1')).toContain(VN.c2);
  });

  it('trashes exactly 1 card from hand (the other stays)', () => {
    const g = swing(1, [VN.c2, VN.c3]);
    accept(g);
    payWith(g, [at(g, 'p1', 'hand', VN.c3)]);
    if (kind(g) === 'choose') choose(g, [at(g, 'p2', 'characters', VN.mohji)]);
    expect(hand(g, 'p1')).toEqual([VN.c2]);
    expect(trash(g, 'p1')).toContain(VN.c3);
  });

  it('only cost 0 Characters are offered: a cost 2 Character is not', () => {
    const g = swing(1, [VN.c2], [VN.mohji, VN.c2]);
    accept(g);
    payWith(g, [at(g, 'p1', 'hand', VN.c2)]);
    if (kind(g) === 'choose') expect(offered(g)).toEqual([VN.mohji]);
  });

  it('declining the cost: nothing is trashed and nothing is K.O.d', () => {
    const g = swing(1, [VN.c2]);
    decline(g);
    expect(chars(g, 'p2')).toEqual([VN.mohji]);
    expect(hand(g, 'p1')).toEqual([VN.c2]);
    expect(kind(g)).toBe('block');
  });

  it('no DON!! given: no offer at all', () => {
    const g = swing(0, [VN.c2]);
    expect(kind(g)).toBe('block');
    endBattle(g);
    expect(chars(g, 'p2')).toEqual([VN.mohji]);
  });

  it('empty hand: the cost cannot be paid, so no K.O.', () => {
    const g = swing(1, []);
    if (kind(g) === 'optional') {
      expect(isLegal(g, { type: 'optional', accept: true })).toBe(false);
      decline(g);
    }
    expect(chars(g, 'p2')).toEqual([VN.mohji]);
    expect(kind(g)).toBe('block');
  });

  it('a Character with cost 1 (not reduced) is not a legal target', () => {
    const g = pos(
      { characters: [{ card: L, don: 1 }], hand: [VN.c2], costArea: { active: 9, rested: 0 } },
      { characters: [VN.mohji] },
    );
    attackLeader(g, at(g, 'p1', 'characters', L));
    if (kind(g) === 'optional') {
      accept(g);
      payWith(g, [at(g, 'p1', 'hand', VN.c2)]);
    }
    if (kind(g) === 'choose') chooseNone(g);
    expect(chars(g, 'p2')).toEqual([VN.mohji]);
    void atMain;
  });
});
