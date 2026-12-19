/**
 * ST10-007 Killer (Character, Purple, cost 5, 6000, Counter +1000, {Kid Pirates}).
 * "[Your Turn] [Once Per Turn] When a DON!! card on your field is returned to your DON!! deck, K.O.
 *  up to 1 of your opponent's rested Characters with a cost of 3 or less."
 * Official Q&A: also activates when the DON!! is returned by an opponent's card.
 *
 * DON!! is returned here by ST10-001 Trafalgar Law's DON!! -3 (my Leader) and, for the Q&A, by
 * OP14-065 Senor Pink ("[On K.O.] Your opponent returns 1 DON!! card from their field").
 */
import { describe, expect, it } from 'vitest';
import {
  at,
  chars,
  choose,
  chooseNone,
  choices,
  endBattle,
  kind,
  lawReturnsDon,
  pos,
  ST10,
  VN,
  X,
  atMain,
  don,
} from './helpers-st10-14-ind-g1.ts';
import { attack } from '../helpers.ts';

const U = 'ST10-007';
const FULLBODY = VN.c2; // ST06-009: cost 2, 4000
const rested = (card: string) => ({ card, rested: true });

/** p1: Law Leader with Killer; p2 characters as given. Law is used to return DON!!. */
function lawGame(p2chars: (string | { card: string; rested: boolean })[]) {
  return pos({ leader: ST10.law, characters: [U] }, { characters: p2chars });
}

describe('ST10-007 Killer', () => {
  it('when my DON!! is returned: offers only rested Characters with cost 3 or less', () => {
    const g = lawGame([
      rested(VN.c3), // cost 3, rested: yes
      rested(FULLBODY), // cost 2, rested: yes
      rested(VN.c4), // cost 4, rested: no
      VN.c2, // cost 2 but active: no
    ]);
    lawReturnsDon(g);
    expect(kind(g)).toBe('choose');
    expect(g.decider).toBe('p1');
    const found = choices(g)
      .map((i) => g.card(i).card)
      .sort();
    expect(found).toEqual([VN.c3, FULLBODY].sort());
  });

  it('K.O.s the chosen rested Character', () => {
    const g = lawGame([rested(VN.c3), rested(FULLBODY)]);
    lawReturnsDon(g);
    choose(g, [at(g, 'p2', 'characters', VN.c3)]);
    expect(chars(g, 'p2')).toEqual([FULLBODY]);
    expect(g.zone('p2', 'trash').map((c) => c.card)).toEqual([VN.c3]);
  });

  it('"up to 1": may choose nothing', () => {
    const g = lawGame([rested(VN.c3)]);
    lawReturnsDon(g);
    chooseNone(g);
    expect(chars(g, 'p2')).toEqual([VN.c3]);
  });

  it('an active Character with cost 3 or less is not a legal target: nothing is asked', () => {
    const g = lawGame([VN.c3, VN.c2]);
    lawReturnsDon(g);
    expect(atMain(g, 'p1')).toBe(true);
    expect(chars(g, 'p2')).toHaveLength(2);
  });

  it('a rested Character with cost 4 is not a legal target', () => {
    const g = lawGame([rested(VN.c4)]);
    lawReturnsDon(g);
    expect(atMain(g, 'p1')).toBe(true);
    expect(chars(g, 'p2')).toEqual([VN.c4]);
  });

  it("only the opponent's Characters are offered, not my own rested ones", () => {
    const g = pos(
      { leader: ST10.law, characters: [U, rested(VN.c2)] },
      { characters: [rested(VN.c3)] },
    );
    lawReturnsDon(g);
    expect(choices(g)).toEqual([at(g, 'p2', 'characters', VN.c3)]);
  });

  it("Q&A: also activates when the DON!! is returned by an opponent's card (Senor Pink [On K.O.])", () => {
    const g = pos({ characters: [U, VN.c6] }, { characters: [rested(X.pink), rested(VN.c3)] });
    const before = don(g, 'p1');
    attack(g, at(g, 'p1', 'characters', VN.c6), at(g, 'p2', 'characters', X.pink));
    endBattle(g);
    expect(don(g, 'p1').deck).toBe(before.deck + 1);
    expect(kind(g)).toBe('choose');
    expect(g.decider).toBe('p1');
    choose(g, [at(g, 'p2', 'characters', VN.c3)]);
    expect(chars(g, 'p2')).toEqual([]);
  });

  it('does not fire when no DON!! is returned (an ordinary battle)', () => {
    const g = pos({ characters: [U, VN.c6] }, { characters: [rested(VN.c2), rested(VN.c1)] });
    attack(g, at(g, 'p1', 'characters', VN.c6), at(g, 'p2', 'characters', VN.c1));
    endBattle(g);
    expect(kind(g)).toBe('main');
    expect(chars(g, 'p2')).toEqual([VN.c2]);
  });

  it('[Once Per Turn]: a second DON!! return in the same turn does not K.O. again', () => {
    const g = pos(
      { leader: ST10.law, characters: [U, VN.c6], costArea: { active: 10, rested: 0 } },
      { characters: [rested(X.pink), rested(VN.c3), rested(FULLBODY)] },
    );
    lawReturnsDon(g);
    choose(g, [at(g, 'p2', 'characters', FULLBODY)]);
    expect(chars(g, 'p2').sort()).toEqual([X.pink, VN.c3].sort());
    // Now my Character K.O.s Senor Pink: one more DON!! is returned, but the effect is used up.
    attack(g, at(g, 'p1', 'characters', VN.c6), at(g, 'p2', 'characters', X.pink));
    endBattle(g);
    expect(kind(g)).toBe('main');
    expect(chars(g, 'p2')).toEqual([VN.c3]);
  });
});
