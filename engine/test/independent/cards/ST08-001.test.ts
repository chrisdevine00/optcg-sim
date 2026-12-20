/**
 * ST08-001 Monkey.D.Luffy (Black Leader, 5000, 5 Life, {Straw Hat Crew}).
 * "[Your Turn] When a Character is K.O.'d, give up to 1 rested DON!! card to this Leader."
 * Official Q&A: when 2 Characters are K.O.'d at the same time during your turn, you may give 2 DON!! cards
 * (up to the number of Characters K.O.'d).
 * Scenery: ST08-015 Gum-Gum Pistol (K.O. cost 2 or less), ST08-005 Shanks (K.O. every cost 1 or less).
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  at,
  atMain,
  attack,
  chars,
  choose,
  chooseNone,
  dons,
  kind,
  playFromHand,
  pos,
  resolveHits,
  VN,
} from './helpers-st0109-ind-g5.ts';

const U = 'ST08-001';
const PISTOL = 'ST08-015';
const SHANKS = 'ST08-005';

const given = (g: ReturnType<typeof pos>) => g.card(g.leader('p1')).don;

/** Answer every "give DON!! to the Leader" prompt with the Leader. Returns how many were asked. */
function giveAll(g: ReturnType<typeof pos>): number {
  let n = 0;
  for (let i = 0; i < 6 && kind(g) === 'choose'; i++) {
    const leader = g.leader('p1');
    const ok = g.legal().some((a) => a.type === 'pick' && a.choice === leader);
    if (!ok) break;
    choose(g, [leader]);
    n++;
  }
  return n;
}

describe('ST08-001 Monkey.D.Luffy', () => {
  it("your turn: an opponent's Character K.O.'d by an effect gives the Leader 1 rested DON!!", () => {
    const g = pos({ leader: U, hand: [PISTOL] }, { characters: [VN.c1, VN.c3] });
    playFromHand(g, PISTOL);
    choose(g, [at(g, 'p2', 'characters', VN.c1)]);
    expect(giveAll(g)).toBe(1);
    expect(given(g)).toBe(1);
  });

  it('the DON!! comes from the rested ones: rested -1, active unchanged', () => {
    const g = pos({ leader: U, hand: [PISTOL] }, { characters: [VN.c1] });
    playFromHand(g, PISTOL);
    expect(dons(g, 'p1')).toMatchObject({ active: 7, rested: 3 });
    choose(g, [at(g, 'p2', 'characters', VN.c1)]);
    giveAll(g);
    expect(dons(g, 'p1')).toMatchObject({ active: 7, rested: 2, given: 1 });
  });

  it('a given DON!! adds +1000 to the Leader on your turn', () => {
    const g = pos({ leader: U, hand: [PISTOL] }, { characters: [VN.c1] });
    playFromHand(g, PISTOL);
    choose(g, [at(g, 'p2', 'characters', VN.c1)]);
    giveAll(g);
    expect(g.power(g.leader('p1'))).toBe(6000);
  });

  it('"a Character": your own Character K.O.\'d on your turn also counts', () => {
    const g = pos(
      { leader: U, hand: [SHANKS, VN.c2], characters: [VN.c1] },
      { characters: [VN.c3] },
    );
    playFromHand(g, SHANKS);
    act(g, { type: 'optional', accept: true });
    choose(g, [at(g, 'p1', 'hand', VN.c2)]);
    expect(chars(g, 'p1')).toEqual([SHANKS]);
    expect(giveAll(g)).toBe(1);
    expect(given(g)).toBe(1);
  });

  it("Q&A: 2 Characters K.O.'d at once let you give 2 DON!! (one per Character)", () => {
    const g = pos(
      { leader: U, hand: [SHANKS, VN.c2], characters: [VN.c1] },
      { characters: [VN.c1] },
    );
    playFromHand(g, SHANKS);
    act(g, { type: 'optional', accept: true });
    choose(g, [at(g, 'p1', 'hand', VN.c2)]);
    giveAll(g);
    expect(given(g)).toBe(2);
  });

  it('with only 1 Character K.O.’d you cannot give 2', () => {
    const g = pos({ leader: U, hand: [PISTOL] }, { characters: [VN.c1] });
    playFromHand(g, PISTOL);
    choose(g, [at(g, 'p2', 'characters', VN.c1)]);
    giveAll(g);
    expect(given(g)).toBe(1);
    expect(atMain(g)).toBe(true);
  });

  it('"up to 1": may give nothing', () => {
    const g = pos({ leader: U, hand: [PISTOL] }, { characters: [VN.c1] });
    playFromHand(g, PISTOL);
    choose(g, [at(g, 'p2', 'characters', VN.c1)]);
    chooseNone(g);
    expect(given(g)).toBe(0);
  });

  it('K.O. in battle on your turn also counts', () => {
    const g = pos(
      { leader: U, costArea: { active: 5, rested: 5 } },
      { characters: [{ card: VN.c1, rested: true }] },
    );
    attack(g, g.leader('p1'), at(g, 'p2', 'characters', VN.c1));
    resolveHits(g);
    expect(chars(g, 'p2')).toEqual([]);
    if (kind(g) === 'choose') giveAll(g);
    expect(given(g)).toBe(1);
  });

  it('with no rested DON!! nothing is given', () => {
    const g = pos(
      { leader: U, costArea: { active: 10, rested: 0 } },
      { characters: [{ card: VN.c1, rested: true }] },
    );
    attack(g, g.leader('p1'), at(g, 'p2', 'characters', VN.c1));
    resolveHits(g);
    expect(chars(g, 'p2')).toEqual([]);
    expect(given(g)).toBe(0);
    expect(atMain(g)).toBe(true);
  });

  it("[Your Turn] only: a Character K.O.'d on the opponent's turn gives nothing", () => {
    const g = pos(
      {
        leader: U,
        costArea: { active: 5, rested: 5 },
        characters: [{ card: VN.c1, rested: true }],
      },
      { characters: [VN.c3], hand: [PISTOL] },
      'p2',
    );
    playFromHand(g, PISTOL);
    choose(g, [at(g, 'p1', 'characters', VN.c1)]);
    expect(chars(g, 'p1')).toEqual([]);
    expect(given(g)).toBe(0);
    expect(atMain(g, 'p2')).toBe(true);
  });
});
