/**
 * OP06-061 Vinsmoke Ichiji (Character, Purple, cost 7, 7000, {The Vinsmoke Family}/{GERMA 66}).
 *
 * Card text: "[On Play] If the number of DON!! cards on your field is equal to or less than the
 * number on your opponent's field, give up to 1 of your opponent's Characters -2000 power during
 * this turn and this Character gains [Rush]."
 *
 * Rules: DON!! on the field counts rested DON!! and DON!! given to cards (CR 3-9); "up to 1"
 * allows choosing none (CR 8-4-4-1); the condition is read when the effect resolves.
 * Q&A (OP06-061): if the DON!! count later becomes greater during that turn, the -2000 and the
 * [Rush] continue for the turn.
 */
import { describe, expect, it } from 'vitest';
import {
  canAttack,
  choose,
  chooseNone,
  choiceCards,
  endTurn,
  kind,
  playCard,
  start,
  V,
  chars,
  fieldDon,
  drive,
} from './helpers-op06-ind-g3.ts';

const ID = 'OP06-061';

function game(
  o: { mine?: { active: number; rested: number }; opp?: { active: number; rested: number } } = {},
) {
  return start({
    p1: { hand: [ID], characters: [V.c1] },
    p2: { characters: [V.c5, V.c3] },
    mineDon: o.mine,
    oppDon: o.opp,
  });
}

describe('OP06-061 Vinsmoke Ichiji: [On Play] DON!! condition, -2000 and Rush', () => {
  it('equal DON!! (10 v 10): up to 1 opponent Character gets -2000 and this Character can attack at once', () => {
    const g = game();
    playCard(g, ID);
    expect(kind(g)).toBe('choose');
    const target = g.find('p2', 'characters', V.c5);
    choose(g, [target]);
    expect(g.power(target)).toBe(5000);
    expect(canAttack(g, g.find('p1', 'characters', ID), g.leader('p2'))).toBe(true);
  });

  it('fewer DON!! than the opponent (9 v 10) also satisfies "equal to or less"', () => {
    const g = game({ mine: { active: 9, rested: 0 } });
    playCard(g, ID);
    const target = g.find('p2', 'characters', V.c5);
    choose(g, [target]);
    expect(g.power(target)).toBe(5000);
  });

  it('rested DON!! count as on the field: 3 active + 7 rested after paying still equals 10', () => {
    const g = game();
    playCard(g, ID);
    expect(fieldDon(g, 'p1')).toBe(10);
    expect(kind(g)).toBe('choose');
  });

  it('more DON!! than the opponent (10 v 5): nothing happens, no Rush', () => {
    const g = game({ opp: { active: 5, rested: 0 } });
    playCard(g, ID);
    expect(kind(g)).toBe('main');
    expect(g.power(g.find('p2', 'characters', V.c5))).toBe(7000);
    expect(canAttack(g, g.find('p1', 'characters', ID), g.leader('p2'))).toBe(false);
  });

  it('only opponent Characters are offered (not mine, not either Leader)', () => {
    const g = game();
    playCard(g, ID);
    expect(choiceCards(g).sort()).toEqual([V.c3, V.c5].sort());
  });

  it('"up to 1": choosing none leaves every power unchanged', () => {
    const g = game();
    playCard(g, ID);
    chooseNone(g);
    expect(g.power(g.find('p2', 'characters', V.c5))).toBe(7000);
    expect(g.power(g.find('p2', 'characters', V.c3))).toBe(5000);
  });

  it('only 1 Character is reduced, not both', () => {
    const g = game();
    playCard(g, ID);
    choose(g, [g.find('p2', 'characters', V.c5)]);
    expect(g.power(g.find('p2', 'characters', V.c3))).toBe(5000);
  });

  it('"during this turn": the -2000 is gone on the opponent\'s turn', () => {
    const g = game();
    playCard(g, ID);
    const target = g.find('p2', 'characters', V.c5);
    choose(g, [target]);
    endTurn(g);
    expect(g.power(target)).toBe(7000);
  });

  it('[Rush] is gained only by this Character: another Character played this turn cannot attack', () => {
    const g = start({
      p1: { hand: [ID], characters: [{ card: V.c1, playedThisTurn: true }] },
      p2: { characters: [V.c5] },
    });
    playCard(g, ID);
    chooseNone(g);
    expect(canAttack(g, g.find('p1', 'characters', V.c1), g.leader('p2'))).toBe(false);
    expect(chars(g)).toEqual([ID, V.c1].sort());
  });

  it('the cost is 7: with 6 active DON!! the card cannot be played', () => {
    const g = game({ mine: { active: 6, rested: 0 } });
    expect(
      g.legal().some((a) => a.type === 'playCard' && a.card === g.find('p1', 'hand', ID)),
    ).toBe(false);
  });

  it("Q&A: if my DON!! later becomes greater than the opponent's that turn, the -2000 and the [Rush] continue", () => {
    // 9 v 9 when played; EB03-038 (rest 1 DON!!, add up to 2 DON!! from the deck) then raises mine to 10 v 9.
    const g = start({
      p1: { hand: [ID, 'EB03-038'], characters: [], donDeck: 1 },
      p2: { characters: [V.c5] },
      mineDon: { active: 9, rested: 0 },
      oppDon: { active: 9, rested: 0 },
    });
    playCard(g, ID);
    const target = g.find('p2', 'characters', V.c5);
    choose(g, [target]);
    playCard(g, 'EB03-038');
    drive(g);
    expect(fieldDon(g, 'p1')).toBe(10);
    expect(g.power(target)).toBe(5000);
    expect(canAttack(g, g.find('p1', 'characters', ID), g.leader('p2'))).toBe(true);
  });
});
