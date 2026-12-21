/**
 * P-090 Charlotte Smoothie (Purple Character, cost 7, 7000, Counter +1000, {Big Mom Pirates}).
 * "[Opponent's Turn] [On K.O.] DON!! -1: Play up to 1 {Big Mom Pirates} type Character card with a cost
 *  equal to or less than the number of DON!! cards on your opponent's field other than [Charlotte
 *  Smoothie] from your hand."
 * The cost limit is the opponent's DON!! count on the field (cost area plus DON!! given to their cards).
 */
import { describe, expect, it } from 'vitest';
import type { PlayerSpec } from '@optcg/engine';
import {
  accept,
  act,
  at,
  attack,
  chars,
  choose,
  chooseNone,
  decision,
  decline,
  donOf,
  endBattle,
  hand,
  kind,
  LD,
  offered,
  payDon,
  playFromHand,
  pos,
  S,
  VN,
  X,
} from './helpers-prest-ind-g2.ts';

const U = 'P-090';
const HAND = [S.bm1, S.bm2, S.bm4, S.bm6, S.bm7, VN.c3];

/** p2 (with the given DON!!) K.O.s the rested Smoothie in battle with a 7000 power Character. */
function koed(p2: Partial<PlayerSpec> = {}, p1hand: string[] = HAND) {
  const g = pos(
    { characters: [{ card: U, rested: true }], hand: p1hand, costArea: { active: 10, rested: 0 } },
    { characters: [VN.c5], costArea: { active: 5, rested: 0 }, ...p2 },
    'p2',
  );
  attack(g, at(g, 'p2', 'characters', VN.c5), at(g, 'p1', 'characters', U));
  endBattle(g);
  return g;
}

/** Accept the DON!! -1 cost and pay it, leaving the pick of the Character. */
function pay(g: ReturnType<typeof koed>) {
  expect(kind(g)).toBe('optional');
  accept(g);
  payDon(g, 1, 'costActive');
}

describe('P-090 Charlotte Smoothie', () => {
  it("[On K.O.] on the opponent's turn: I may pay DON!! -1 (optional)", () => {
    const g = koed();
    expect(chars(g, 'p1')).toEqual([]);
    expect(decision(g)?.kind).toBe('optional');
    expect(decision(g)?.player).toBe('p1');
  });

  it('the opponent has 5 DON!!: offers {Big Mom Pirates} Characters with cost 5 or less only', () => {
    const g = koed();
    pay(g);
    expect(offered(g)).toEqual([S.bm1, S.bm2, S.bm4].sort());
  });

  it('boundary: with 6 DON!! on their field a cost 6 Character is offered too, a cost 7 one is not', () => {
    const g = koed({ costArea: { active: 6, rested: 0 } });
    pay(g);
    expect(offered(g)).toEqual([S.bm1, S.bm2, S.bm4, S.bm6].sort());
  });

  it("DON!! given to the opponent's cards count as on their field: 4 + 2 given = 6", () => {
    const g = koed({ leader: { card: LD.kid, don: 2 }, costArea: { active: 4, rested: 0 } });
    pay(g);
    expect(offered(g)).toContain(S.bm6);
    expect(offered(g)).not.toContain(S.bm7);
  });

  it('the limit is their DON!! count, not mine: I have 10 but only cost 5 or less is offered', () => {
    const g = koed();
    expect(donOf(g, 'p1').active).toBe(10);
    pay(g);
    expect(offered(g)).not.toContain(S.bm6);
  });

  it('plays the chosen Character from my hand for free', () => {
    const g = koed();
    pay(g);
    choose(g, [at(g, 'p1', 'hand', S.bm4)]);
    expect(chars(g, 'p1')).toEqual([S.bm4]);
    expect(hand(g, 'p1')).toEqual([S.bm1, S.bm2, S.bm6, S.bm7, VN.c3]);
    expect(donOf(g, 'p1')).toMatchObject({ deck: 1, active: 9 });
  });

  it('"other than [Charlotte Smoothie]": another card named Charlotte Smoothie is not offered, a cost 7 {Big Mom Pirates} is', () => {
    const g = koed({ costArea: { active: 8, rested: 0 } }, [S.smoothie, S.bm7, S.bm6]);
    pay(g);
    expect(offered(g)).toEqual([S.bm7, S.bm6].sort());
  });

  it('"up to 1": may play nothing (the DON!! are still returned)', () => {
    const g = koed();
    pay(g);
    chooseNone(g);
    expect(chars(g, 'p1')).toEqual([]);
    expect(donOf(g, 'p1').deck).toBe(1);
  });

  it('declining the DON!! -1: no DON!! returned and nothing played', () => {
    const g = koed();
    decline(g);
    expect(donOf(g, 'p1')).toMatchObject({ deck: 0, active: 10 });
    expect(chars(g, 'p1')).toEqual([]);
    expect(hand(g, 'p1')).toHaveLength(6);
  });

  it("an opponent's effect K.O. on their turn works too", () => {
    const g = pos(
      {
        characters: [{ card: U, rested: true }],
        hand: [S.bm1, S.bm2],
        costArea: { active: 10, rested: 0 },
      },
      { leader: LD.kid, hand: [X.ko], costArea: { active: 9, rested: 0 } },
      'p2',
    );
    playFromHand(g, X.ko);
    choose(g, [at(g, 'p1', 'characters', U)]);
    pay(g);
    expect(offered(g)).toEqual([S.bm1, S.bm2].sort());
    act(g, { type: 'pick', choice: at(g, 'p1', 'hand', S.bm2) });
    expect(chars(g, 'p1')).toEqual([S.bm2]);
  });
});
