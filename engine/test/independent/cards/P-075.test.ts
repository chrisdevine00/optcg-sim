/**
 * P-075 Monkey.D.Luffy (Black Character, cost 7, 7000, no Counter).
 * Card text: "[On Play] Give up to 1 rested DON!! card to your Leader or 1 of your Characters.
 * [When Attacking] If you have a Character with a cost of 8 or more on your field, draw 1 card and
 * trash 1 card from your hand."
 */
import { describe, expect, it } from 'vitest';
import {
  attack,
  C,
  choiceCards,
  choose,
  chooseNone,
  don,
  inst,
  kind,
  LD,
  myTurn,
  playFromHand,
  SC,
  side,
} from './helpers-p2-ind-g1.ts';

const ME = 'P-075';

function onPlay(rested: number, chars: string[] = []) {
  const g = myTurn(
    side(LD.luffy, C.gordon, { hand: [ME], characters: chars, costArea: { active: 7, rested } }),
    side(LD.kaido, C.mohji),
  );
  playFromHand(g, ME);
  return g;
}

describe('P-075 Monkey.D.Luffy [On Play]: give up to 1 rested DON!! to the Leader or a Character', () => {
  it('gives a rested DON!! to my Leader: it leaves the rested pool', () => {
    const g = onPlay(2);
    choose(g, [g.leader('p1')]);
    expect(g.card(g.leader('p1')).don).toBe(1);
    expect(don(g, 'p1').rested).toBe(8); // 7 paid + 2 rested - 1 given
  });

  it('gives it to one of my Characters instead', () => {
    const g = onPlay(1, [C.c3]);
    choose(g, [inst(g, 'p1', 'characters', C.c3)]);
    expect(g.card(inst(g, 'p1', 'characters', C.c3)).don).toBe(1);
    expect(g.card(g.leader('p1')).don).toBe(0);
  });

  it("the Leader, my Characters and this Luffy are the offered targets, not the opponent's", () => {
    const g = onPlay(1, [C.c3]);
    expect(choiceCards(g)).toEqual([ME, C.c3, LD.luffy].sort());
  });

  it('"up to 1": choosing nothing gives no DON!!', () => {
    const g = onPlay(2);
    chooseNone(g);
    expect(g.card(g.leader('p1')).don).toBe(0);
    expect(don(g, 'p1').rested).toBe(9);
  });

  it('a given DON!! gives the Character +1000 power on my turn (7000 -> 8000 on Luffy)', () => {
    const g = onPlay(1);
    choose(g, [inst(g, 'p1', 'characters', ME)]);
    expect(g.power(inst(g, 'p1', 'characters', ME))).toBe(8000);
  });

  it('only 1 DON!! is given, never 2', () => {
    const g = onPlay(3);
    choose(g, [g.leader('p1')]);
    expect(g.card(g.leader('p1')).don).toBe(1);
    expect(kind(g)).toBe('main');
  });
});

describe('P-075 Monkey.D.Luffy [When Attacking]: with a cost 8+ Character, draw 1 and trash 1', () => {
  function attackGame(chars: string[], hand: string[], oppChars: string[] = []) {
    const g = myTurn(
      side(LD.luffy, C.gordon, { characters: [ME, ...chars], hand }),
      side(LD.kaido, C.mohji, { characters: oppChars }),
    );
    attack(g, inst(g, 'p1', 'characters', ME), g.leader('p2'));
    return g;
  }
  const handCards = (g: ReturnType<typeof attackGame>) =>
    g
      .zone('p1', 'hand')
      .map((c) => c.card)
      .sort();

  it('with a cost 8 Character: draws 1 (a Gordon) then trashes the chosen card', () => {
    const g = attackGame([SC.slash8], [C.c2, C.c3]);
    expect(kind(g)).toBe('choose');
    choose(g, [g.find('p1', 'hand', C.c2)]);
    expect(handCards(g)).toEqual([C.c3, C.gordon].sort());
    expect(g.zone('p1', 'trash').map((c) => c.card)).toEqual([C.c2]);
    expect(g.zone('p1', 'deck')).toHaveLength(14);
  });

  it('draw first, then trash: the drawn card may be the one trashed', () => {
    const g = attackGame([SC.slash8], [C.c2]);
    expect(g.zone('p1', 'hand')).toHaveLength(2); // already drawn when the trash is asked
    choose(g, [g.find('p1', 'hand', C.gordon)]);
    expect(handCards(g)).toEqual([C.c2]);
  });

  it('cost 7 is not enough (boundary: 8 or more)', () => {
    const g = attackGame([SC.strike7], [C.c2]);
    expect(handCards(g)).toEqual([C.c2]);
    expect(kind(g)).toBe('block');
  });

  it('no other Character at all (Luffy himself is cost 7): nothing happens', () => {
    const g = attackGame([], [C.c2]);
    expect(handCards(g)).toEqual([C.c2]);
    expect(g.zone('p1', 'deck')).toHaveLength(15);
  });

  it("an opponent's cost 8 Character does not count", () => {
    const g = attackGame([], [C.c2], [SC.slash8]);
    expect(handCards(g)).toEqual([C.c2]);
    expect(g.zone('p1', 'deck')).toHaveLength(15);
  });

  it('exactly 1 card is drawn and 1 trashed: hand size is unchanged', () => {
    const g = attackGame([SC.slash8], [C.c2, C.c3, C.c4]);
    choose(g, [g.find('p1', 'hand', C.c4)]);
    expect(g.zone('p1', 'hand')).toHaveLength(3);
    expect(g.zone('p1', 'trash')).toHaveLength(1);
  });

  it('the trash is mandatory: the choice offers every hand card including the drawn one', () => {
    const g = attackGame([SC.slash8], [C.c2, C.c3]);
    expect(choiceCards(g)).toEqual([C.c2, C.c3, C.gordon].sort());
  });
});
