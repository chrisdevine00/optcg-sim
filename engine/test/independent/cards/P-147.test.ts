/**
 * P-147 Miss.Valentine(Mikita) (Black Character, cost 3, 3000, Counter +1000, {Baroque Works}).
 * "If there is a Character with a cost of 0 or with a cost of 8 or more, this Character gains +2000 power.
 *  [On K.O.] Add up to 1 Character card with a type including "Baroque Works" from your trash to your hand."
 */
import { describe, expect, it } from 'vitest';
import {
  at,
  attack,
  chars,
  choose,
  chooseNone,
  endBattle,
  hand,
  kind,
  offered,
  playFromHand,
  pos,
  S,
  SHRINK,
  LD,
  VN,
  X,
} from './helpers-prest-ind-g2.ts';

const U = 'P-147';
const pw = (g: ReturnType<typeof pos>) => g.power(at(g, 'p1', 'characters', U));

/** p2's 7000 power Character K.O.s the rested P-147 in battle; stops at the [On K.O.] pick. */
function koed(trash: string[]) {
  const g = pos({ characters: [{ card: U, rested: true }], trash }, { characters: [VN.c5] }, 'p2');
  attack(g, at(g, 'p2', 'characters', VN.c5), at(g, 'p1', 'characters', U));
  endBattle(g);
  return g;
}

describe('P-147 Miss.Valentine(Mikita)', () => {
  it('no Character with cost 0 or 8+: 3000 power', () => {
    expect(pw(pos({ characters: [U, VN.c3] }, { characters: [VN.c4] }))).toBe(3000);
  });

  it('my own cost 8 Character: +2000 (5000)', () => {
    expect(pw(pos({ characters: [U, VN.c8] }))).toBe(5000);
  });

  it('"there is a Character": a cost 8 Character on the opponent side counts too', () => {
    expect(pw(pos({ characters: [U] }, { characters: [VN.c8] }))).toBe(5000);
  });

  it('boundary: a cost 7 Character does not count', () => {
    expect(pw(pos({ characters: [U, VN.c7] }, { characters: [VN.c7] }))).toBe(3000);
  });

  it('a cost 10 Character counts (8 or more); the bonus is +2000 once, not per Character', () => {
    expect(pw(pos({ characters: [U, VN.c10] }, { characters: [VN.c8] }))).toBe(5000);
  });

  it('a Character with its cost reduced to 0 counts, including Miss.Valentine herself', () => {
    const g = pos({ characters: [U] }, { hand: [SHRINK.cost4], characters: [] }, 'p2');
    expect(pw(g)).toBe(3000);
    playFromHand(g, SHRINK.cost4);
    choose(g, [at(g, 'p1', 'characters', U)]);
    expect(g.card(at(g, 'p1', 'characters', U)).cost).toBe(0);
    expect(pw(g)).toBe(5000);
  });

  it('the condition is live: when the cost 8 Character is K.O.d the bonus goes away', () => {
    const g = pos(
      { characters: [U, { card: VN.c8, rested: true }] },
      { leader: { card: LD.kid, don: 5 }, costArea: { active: 5, rested: 0 } },
      'p2',
    );
    expect(g.power(at(g, 'p1', 'characters', U))).toBe(5000);
    attack(g, g.leader('p2'), at(g, 'p1', 'characters', VN.c8));
    endBattle(g);
    expect(chars(g, 'p1')).toEqual([U]);
    expect(g.power(at(g, 'p1', 'characters', U))).toBe(3000);
  });

  it('[On K.O.] offers Characters with "Baroque Works" in a type (also Former Baroque Works), not others', () => {
    const g = koed([S.bwKO, S.formerBW, VN.c3, S.navy2]);
    expect(kind(g)).toBe('choose');
    // Miss.Valentine herself is in the trash by now and is a Baroque Works Character too.
    expect(offered(g)).toEqual([S.bwKO, S.formerBW, U].sort());
  });

  it('[On K.O.] adds the chosen card to my hand', () => {
    const g = koed([S.bwKO, VN.c3]);
    choose(g, [at(g, 'p1', 'trash', S.bwKO)]);
    expect(hand(g)).toEqual([S.bwKO]);
  });

  it('[On K.O.] "up to 1": may take none', () => {
    const g = koed([S.bwKO, S.bwKO2]);
    chooseNone(g);
    expect(hand(g)).toEqual([]);
  });

  it('[On K.O.] with no matching card in my trash: nothing is added', () => {
    const g = koed([VN.c3, S.navy2]);
    expect(hand(g)).toEqual([]);
  });

  it("[On K.O.] also fires when an opponent's effect K.O.s her", () => {
    const g = pos(
      { characters: [{ card: U, rested: true }], trash: [S.bwKO] },
      { leader: LD.kid, hand: [X.ko] },
      'p2',
    );
    playFromHand(g, X.ko);
    choose(g, [at(g, 'p1', 'characters', U)]);
    expect(chars(g, 'p1')).toEqual([]);
    choose(g, [at(g, 'p1', 'trash', S.bwKO)]);
    expect(hand(g)).toEqual([S.bwKO]);
  });
});
