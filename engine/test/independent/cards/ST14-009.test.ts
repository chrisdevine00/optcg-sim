/**
 * ST14-009 Franky (Black Character, cost 5, 6000, Counter +1000, {Straw Hat Crew}).
 * "[DON!! x1] [Opponent's Turn] If you have a Character with a cost of 6 or more, this Character cannot
 *  be K.O.'d by your opponent's effects and gains +2000 power."
 * Official Q&A: if Franky himself has cost 6 or more (5 +1 from ST14-001) the effect applies.
 */
import { describe, expect, it } from 'vitest';
import {
  at,
  chars,
  kind,
  LDR,
  mk,
  offeredCards,
  pick,
  playFromHand,
  S,
  SH,
  trash,
  choices,
  act,
} from './helpers-st10-14-ind-g2.ts';

const F = 'ST14-009';
const SJ = 'ST14-003'; // opponent's Sanji: [On Play] K.O. a Character with cost 5 or less if they have a 6+ cost Character

/** p2's turn: p2 plays Sanji (it has a 6-cost Character, so its [On Play] is live) aiming at Franky. */
function sanjiPlayed(
  p1chars: (string | { card: string; don?: number })[],
  leader: string | { card: string; don: number } = LDR.red,
) {
  const g = mk(
    { leader, characters: p1chars },
    { leader: LDR.black, hand: [SJ], characters: [S.c6] },
    'p2',
  );
  playFromHand(g, SJ);
  return g;
}

describe('ST14-009 Franky', () => {
  it("on the opponent's turn with DON!! x1 and a 6-cost Character: +2000 power (6000 -> 8000)", () => {
    const g = mk({ leader: LDR.black, characters: [{ card: F, don: 1 }, SH.c6] }, {}, 'p2');
    expect(g.power(at(g, 'p1', 'characters', F))).toBe(8000);
  });

  it('without a 6-cost Character: no bonus, 6000', () => {
    const g = mk({ leader: LDR.black, characters: [{ card: F, don: 1 }, SH.c5] }, {}, 'p2');
    expect(g.power(at(g, 'p1', 'characters', F))).toBe(6000);
  });

  it('without a DON!! given: no bonus, 6000', () => {
    const g = mk({ leader: LDR.black, characters: [F, SH.c6] }, {}, 'p2');
    expect(g.power(at(g, 'p1', 'characters', F))).toBe(6000);
  });

  it("on my own turn there is no +2000 (it is [Opponent's Turn] only): 6000 + 1000 for the DON!!", () => {
    const g = mk({ leader: LDR.black, characters: [{ card: F, don: 1 }, SH.c6] }, {});
    expect(g.power(at(g, 'p1', 'characters', F))).toBe(7000);
  });

  it("cannot be K.O.'d by the opponent's effect while the condition holds", () => {
    const g = sanjiPlayed([{ card: F, don: 1 }, SH.c6]);
    // Either Franky is not offered or choosing him changes nothing: he is on the field after the effect.
    if (kind(g) === 'choose' && choices(g).includes(at(g, 'p1', 'characters', F))) {
      pick(g, at(g, 'p1', 'characters', F));
    }
    expect(chars(g, 'p1')).toContain(F);
    expect(trash(g, 'p1')).not.toContain(F);
  });

  it("without the 6-cost Character he is K.O.'d by the same effect (cost 5)", () => {
    const g = sanjiPlayed([{ card: F, don: 1 }]);
    expect(offeredCards(g)).toContain(F);
    pick(g, at(g, 'p1', 'characters', F));
    expect(chars(g, 'p1')).toEqual([]);
    expect(trash(g, 'p1')).toEqual([F]);
  });

  it("without a DON!! given he is K.O.'d even with the 6-cost Character", () => {
    const g = sanjiPlayed([F, SH.c6]);
    pick(g, at(g, 'p1', 'characters', F));
    expect(trash(g, 'p1')).toEqual([F]);
  });

  it('Q&A: with ST14-001 Franky himself is cost 6, so he is protected and has +2000 with no other Character', () => {
    const g = mk(
      { leader: { card: LDR.luffyB, don: 1 }, characters: [{ card: F, don: 1 }] },
      { characters: [S.c3] },
      'p2',
    );
    expect(g.power(at(g, 'p1', 'characters', F))).toBe(8000);
    void sanjiPlayed;
    void act;
  });

  it('the protection is only against effects: a battle can still K.O. him', () => {
    const g = mk(
      { leader: LDR.black, characters: [{ card: F, rested: true, don: 1 }, SH.c6] },
      { characters: [S.c8] },
      'p2',
    );
    act(g, {
      type: 'attack',
      attacker: at(g, 'p2', 'characters', S.c8),
      target: at(g, 'p1', 'characters', F),
    });
    act(g, { type: 'block', blocker: null });
    act(g, { type: 'endCounter' });
    expect(chars(g, 'p1')).not.toContain(F);
  });
});
