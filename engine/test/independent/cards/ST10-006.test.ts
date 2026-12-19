/**
 * ST10-006 Monkey.D.Luffy (Character, Red, cost 10, 11000, no Counter, {Straw Hat Crew}).
 * "[Rush] [Once Per Turn] When your opponent activates a [Blocker], K.O. up to 1 of your opponent's
 *  Characters with 8000 power or less."
 * Official Q&A: the K.O. may hit a Character other than the one that blocked; if it K.O.s the
 * blocker the battle ends without a Counter Step.
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  at,
  canAttackAny,
  choose,
  chooseNone,
  choices,
  endBattle,
  kind,
  playFromHand,
  pos,
  VN,
} from './helpers-st10-14-ind-g1.ts';
import { attack, K } from '../helpers.ts';

const U = 'ST10-006';
const BLK = K.blockerLaw; // ST10-010 Trafalgar Law: Purple, cost 4, 5000, [Blocker]

/** p1 has Luffy on the field; p1's Leader attacks and p2 blocks with `BLK`. Stops at the effect's choice. */
function blocked(p2chars: string[] = [BLK], p1chars: string[] = [U]) {
  const g = pos({ characters: p1chars }, { characters: p2chars });
  attack(g, g.leader('p1'), g.leader('p2'));
  act(g, { type: 'block', blocker: at(g, 'p2', 'characters', BLK) });
  return g;
}

describe('ST10-006 Monkey.D.Luffy', () => {
  it('[Rush]: can attack the turn it is played', () => {
    const g = pos({ hand: [U] }, {});
    playFromHand(g, U);
    expect(canAttackAny(g, at(g, 'p1', 'characters', U))).toBe(true);
  });

  it('when the opponent blocks: offers Characters with 8000 power or less, not 9000 (8000 is the boundary)', () => {
    const g = blocked([BLK, VN.c6, VN.c7]);
    expect(kind(g)).toBe('choose');
    expect(g.decider).toBe('p1');
    const names = choices(g)
      .map((i) => g.card(i).card)
      .sort();
    expect(names).toEqual([BLK, VN.c6].sort());
  });

  it('K.O.s the chosen Character (an 8000 power Character that did not block)', () => {
    const g = blocked([BLK, VN.c6]);
    choose(g, [at(g, 'p2', 'characters', VN.c6)]);
    expect(g.zone('p2', 'characters').map((c) => c.card)).toEqual([BLK]);
    expect(g.zone('p2', 'trash').map((c) => c.card)).toEqual([VN.c6]);
  });

  it('Q&A: K.O.ing a Character other than the blocker is allowed, and the block battle goes on', () => {
    const g = blocked([BLK, VN.c3]);
    choose(g, [at(g, 'p2', 'characters', VN.c3)]);
    // The blocker is still the target of the attack: the battle continues (Counter Step is reached).
    expect(kind(g)).toBe('counter');
    expect(g.zone('p2', 'characters').map((c) => c.card)).toEqual([BLK]);
  });

  it('Q&A: K.O.ing the blocker ends the battle without a Counter Step', () => {
    const g = blocked([BLK]);
    choose(g, [at(g, 'p2', 'characters', BLK)]);
    expect(g.zone('p2', 'characters')).toHaveLength(0);
    expect(kind(g)).toBe('main');
    expect(g.life('p2')).toBe(3);
  });

  it('"up to 1": may choose nothing, and the block stands', () => {
    const g = blocked([BLK, VN.c3]);
    chooseNone(g);
    expect(g.zone('p2', 'characters')).toHaveLength(2);
    expect(kind(g)).toBe('counter');
  });

  it('does not fire when the attack is not blocked', () => {
    const g = pos({ characters: [U] }, { characters: [BLK, VN.c3] });
    attack(g, g.leader('p1'), g.leader('p2'));
    act(g, { type: 'block', blocker: null });
    expect(kind(g)).not.toBe('choose');
    endBattle(g);
    expect(g.zone('p2', 'characters')).toHaveLength(2);
  });

  it('[Once Per Turn]: a second [Blocker] in the same turn does not trigger it again', () => {
    const g = pos({ characters: [U, VN.c4] }, { characters: [BLK, K.blockerFranky, VN.c3, VN.c3] });
    attack(g, g.leader('p1'), g.leader('p2'));
    act(g, { type: 'block', blocker: at(g, 'p2', 'characters', BLK) });
    choose(g, [at(g, 'p2', 'characters', VN.c3, 0)]);
    endBattle(g);
    expect(kind(g)).toBe('main');
    attack(g, at(g, 'p1', 'characters', VN.c4), g.leader('p2'));
    act(g, { type: 'block', blocker: at(g, 'p2', 'characters', K.blockerFranky) });
    expect(kind(g)).not.toBe('choose');
    // The first Blocker fell in battle (5000 vs 5000), one VN.c3 to the first trigger; the second trigger did not fire.
    expect(
      g
        .zone('p2', 'characters')
        .map((c) => c.card)
        .sort(),
    ).toEqual([K.blockerFranky, VN.c3].sort());
  });

  it("only my opponent's Characters are offered, never my own", () => {
    const g = blocked([BLK], [U, VN.c3]);
    expect(choices(g)).toEqual([at(g, 'p2', 'characters', BLK)]);
  });

  it("works when another of my attackers is blocked (not only Luffy's own attack)", () => {
    const g = pos({ characters: [U, VN.c4] }, { characters: [BLK, VN.c3] });
    attack(g, at(g, 'p1', 'characters', VN.c4), g.leader('p2'));
    act(g, { type: 'block', blocker: at(g, 'p2', 'characters', BLK) });
    expect(kind(g)).toBe('choose');
    choose(g, [at(g, 'p2', 'characters', VN.c3)]);
    expect(g.zone('p2', 'characters').map((c) => c.card)).toEqual([BLK]);
  });
});
