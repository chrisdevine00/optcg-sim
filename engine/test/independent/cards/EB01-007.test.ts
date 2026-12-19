/**
 * EB01-007 Yamato (Character, Red, cost 5, 5000, Counter +2000, {Land of Wano}).
 *
 * Card text (cards/data):
 *   "[Activate: Main] [Once Per Turn] Give up to 1 rested DON!! card to your Leader or 1 of your
 *    Characters."
 */
import { describe, expect, it } from 'vitest';
import {
  activate,
  C,
  canActivate,
  choiceCards,
  choose,
  chooseNone,
  don,
  endTurn,
  inst,
  kind,
  LD,
  myTurn,
  side,
  theirTurn,
} from './helpers-eb01-ind-g1.ts';

const ME = 'EB01-007';

function field(rested: number, chars: string[] = [C.c3]) {
  return myTurn(
    side(LD.luffy, C.gordon, {
      characters: [ME, ...chars],
      costArea: { active: 3, rested },
    }),
    side(LD.kaido, C.mohji, { characters: [C.c4] }),
  );
}

describe('EB01-007 Yamato', () => {
  it('gives a rested DON!! to my Leader (+1000 power on my turn)', () => {
    const g = field(2);
    activate(g, inst(g, 'p1', 'characters', ME));
    choose(g, [g.leader('p1')]);
    expect(g.card(g.leader('p1')).don).toBe(1);
    expect(don(g, 'p1').rested).toBe(1);
    expect(g.power(g.leader('p1'))).toBe(6000);
  });

  it('gives it to a Character instead (Yamato herself and the other Character are offered too)', () => {
    const g = field(2);
    activate(g, inst(g, 'p1', 'characters', ME));
    expect(choiceCards(g)).toEqual([ME, C.c3, LD.luffy].sort());
    choose(g, [inst(g, 'p1', 'characters', C.c3)]);
    expect(g.card(inst(g, 'p1', 'characters', C.c3)).don).toBe(1);
    expect(g.power(inst(g, 'p1', 'characters', C.c3))).toBe(6000);
  });

  it("the opponent's cards are not offered", () => {
    const g = field(2);
    activate(g, inst(g, 'p1', 'characters', ME));
    expect(choiceCards(g)).not.toContain(C.c4);
    expect(choiceCards(g)).not.toContain(LD.kaido);
  });

  it('only a RESTED DON!! is given: active DON!! stay active', () => {
    const g = field(1);
    activate(g, inst(g, 'p1', 'characters', ME));
    choose(g, [g.leader('p1')]);
    expect(don(g, 'p1')).toMatchObject({ active: 3, rested: 0 });
  });

  it('with no rested DON!! nothing can be given', () => {
    const g = field(0);
    if (canActivate(g, inst(g, 'p1', 'characters', ME))) {
      activate(g, inst(g, 'p1', 'characters', ME));
      if (kind(g) === 'choose') chooseNone(g);
    }
    expect(g.card(g.leader('p1')).don).toBe(0);
    expect(don(g, 'p1').active).toBe(3);
  });

  it('"up to 1": choosing nothing gives no DON!!', () => {
    const g = field(2);
    activate(g, inst(g, 'p1', 'characters', ME));
    chooseNone(g);
    expect(g.card(g.leader('p1')).don).toBe(0);
    expect(don(g, 'p1').rested).toBe(2);
  });

  it('[Once Per Turn]: after one use it cannot be activated again this turn', () => {
    const g = field(3);
    activate(g, inst(g, 'p1', 'characters', ME));
    choose(g, [g.leader('p1')]);
    expect(canActivate(g, inst(g, 'p1', 'characters', ME))).toBe(false);
    expect(g.card(g.leader('p1')).don).toBe(1);
  });

  it('[Once Per Turn] resets on my next turn', () => {
    const g = field(3);
    activate(g, inst(g, 'p1', 'characters', ME));
    choose(g, [g.leader('p1')]);
    endTurn(g);
    endTurn(g);
    expect(canActivate(g, inst(g, 'p1', 'characters', ME))).toBe(true);
  });

  it("it is an [Activate: Main]: not offered on the opponent's turn", () => {
    const g = theirTurn(
      side(LD.luffy, C.gordon, { characters: [ME], costArea: { active: 3, rested: 2 } }),
      side(LD.kaido, C.mohji),
    );
    expect(
      g.legal().some((a) => a.type === 'activate' && a.card === inst(g, 'p1', 'characters', ME)),
    ).toBe(false);
  });
});
