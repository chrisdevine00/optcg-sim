/**
 * ST01-015 Gum-Gum Jet Pistol (Red Event, cost 4, {Straw Hat Crew}/{Supernovas}).
 * "[Main] K.O. up to 1 of your opponent's Characters with 6000 power or less."
 * "[Trigger] Activate this card's [Main] effect."
 * Official Q&A: only a Character whose current power is 6000 or less can be K.O.'d.
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  at,
  atMain,
  chars,
  choices,
  choose,
  chooseNone,
  decision,
  don,
  kind,
  playFromHand,
  pos,
  theyHitLeader,
  VN,
} from './helpers-st0109-ind-g1.ts';

const JP = 'ST01-015';

const setup = (opp: string[]) => pos({ hand: [JP] }, { characters: opp });

describe('ST01-015 Gum-Gum Jet Pistol', () => {
  it('K.O.s a Character with exactly 6000 power (boundary)', () => {
    const g = setup([VN.c4]);
    playFromHand(g, JP);
    choose(g, [at(g, 'p2', 'characters', VN.c4)]);
    expect(chars(g, 'p2')).toEqual([]);
    expect(g.zone('p2', 'trash').map((c) => c.card)).toEqual([VN.c4]);
  });

  it('does not offer a 7000 power Character, only the 6000 and 5000 ones', () => {
    const g = setup([VN.c5, VN.c4, VN.c3]);
    playFromHand(g, JP);
    expect(choices(g).sort()).toEqual(
      [at(g, 'p2', 'characters', VN.c4), at(g, 'p2', 'characters', VN.c3)].sort(),
    );
  });

  it("only 1 Character is K.O.'d even when several are eligible", () => {
    const g = setup([VN.c4, VN.c3, VN.c2]);
    playFromHand(g, JP);
    choose(g, [at(g, 'p2', 'characters', VN.c3)]);
    expect(chars(g, 'p2').sort()).toEqual([VN.c4, VN.c2].sort());
  });

  it('"up to 1": may K.O. nobody', () => {
    const g = setup([VN.c4]);
    playFromHand(g, JP);
    chooseNone(g);
    expect(chars(g, 'p2')).toEqual([VN.c4]);
  });

  it('costs 4 DON!!, and the Event goes to the trash', () => {
    const g = setup([VN.c4]);
    playFromHand(g, JP);
    choose(g, [at(g, 'p2', 'characters', VN.c4)]);
    expect(don(g, 'p1')).toMatchObject({ active: 6, rested: 4 });
    expect(g.zone('p1', 'trash').map((c) => c.card)).toEqual([JP]);
  });

  it('cannot be played with fewer than 4 active DON!!', () => {
    const g = pos({ hand: [JP], costArea: { active: 3, rested: 0 } }, { characters: [VN.c4] });
    expect(g.legal().some((a) => a.type === 'playCard')).toBe(false);
  });

  it("does not target the opponent's Leader and never my own Characters", () => {
    const g = pos({ hand: [JP], characters: [VN.c2] }, { characters: [VN.c3] });
    playFromHand(g, JP);
    expect(choices(g)).toEqual([at(g, 'p2', 'characters', VN.c3)]);
  });

  it('Q&A: the current power decides: a Zoro (5000 + 1000 from his [DON!! x1]) is exactly 6000, a legal target', () => {
    const g = pos(
      { hand: [JP] },
      { characters: [{ card: 'ST01-013', don: 1 }], costArea: { active: 9, rested: 0 } },
    );
    const zoro = at(g, 'p2', 'characters', 'ST01-013');
    expect(g.power(zoro)).toBe(6000);
    playFromHand(g, JP);
    expect(choices(g)).toEqual([zoro]);
    choose(g, [zoro]);
    expect(chars(g, 'p2')).toEqual([]);
  });

  it('[Trigger]: activating it from Life K.O.s a Character of 6000 or less', () => {
    const g = pos({ life: [JP, VN.mohji] }, { characters: [VN.c4, VN.c5] }, 'p2');
    theyHitLeader(g, at(g, 'p2', 'characters', VN.c4));
    act(g, { type: 'block', blocker: null });
    act(g, { type: 'endCounter' });
    expect(decision(g)?.kind).toBe('trigger');
    act(g, { type: 'trigger', activate: true });
    expect(kind(g)).toBe('choose');
    // The 7000 Character is not a legal target; the 6000 attacker is.
    expect(choices(g)).toEqual([at(g, 'p2', 'characters', VN.c4)]);
    choose(g, [at(g, 'p2', 'characters', VN.c4)]);
    expect(chars(g, 'p2')).toEqual([VN.c5]);
    expect(atMain(g, 'p2')).toBe(true);
  });
});
