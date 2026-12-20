/**
 * P-027 General Franky (Red Character, cost 2, 4000, no Counter, {Straw Hat Crew}).
 * "Also treat this card's name as [Franky] according to the rules."
 * "[Opponent's Turn] All of your Characters with 3000 base power or less gain +1000 power."
 * Official Q&A: two copies on the field give the Characters +2000.
 */
import { describe, expect, it } from 'vitest';
import { type Side, act, at, endBattle, endTurn, PW, pos, VN } from './helpers-st0109-ind-g7.ts';

const F = 'P-027';

/** p1's field during p2's turn (turn 4). */
const theirTurn = (p1chars: Side['characters']) => pos({ characters: p1chars }, {}, 'p2');

describe('P-027 General Franky', () => {
  it("on the opponent's turn a 3000 base power Character gains +1000 (3000 -> 4000)", () => {
    const g = theirTurn([F, VN.mohji]);
    expect(g.power(at(g, 'p1', 'characters', VN.mohji))).toBe(4000);
  });

  it('a 2000 and a 1000 power Character gain it too', () => {
    const g = theirTurn([F, PW.p2000, PW.p1000]);
    expect(g.power(at(g, 'p1', 'characters', PW.p2000))).toBe(3000);
    expect(g.power(at(g, 'p1', 'characters', PW.p1000))).toBe(2000);
  });

  it('a 4000 base power Character (and Franky himself, 4000) gains nothing', () => {
    const g = theirTurn([F, VN.c2]);
    expect(g.power(at(g, 'p1', 'characters', VN.c2))).toBe(4000);
    expect(g.power(at(g, 'p1', 'characters', F))).toBe(4000);
  });

  it('on your own turn there is no bonus', () => {
    const g = pos({ characters: [F, VN.mohji] }, {});
    expect(g.power(at(g, 'p1', 'characters', VN.mohji))).toBe(3000);
  });

  it('the bonus goes away when the turn passes to you (opponent -> your turn)', () => {
    const g = pos({ characters: [F, VN.mohji] }, {}, 'p2');
    expect(g.power(at(g, 'p1', 'characters', VN.mohji))).toBe(4000);
    endTurn(g);
    expect(g.decider).toBe('p1');
    expect(g.power(at(g, 'p1', 'characters', VN.mohji))).toBe(3000);
  });

  it('does not boost the opponent Characters or your Leader', () => {
    const g = pos({ characters: [F] }, { characters: [VN.mohji] }, 'p2');
    expect(g.power(at(g, 'p2', 'characters', VN.mohji))).toBe(3000);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('Q&A: two copies on the field give +2000 to a 3000 Character', () => {
    const g = theirTurn([F, F, VN.mohji]);
    expect(g.power(at(g, 'p1', 'characters', VN.mohji))).toBe(5000);
  });

  it('a rested Character with 3000 base power still gets the bonus', () => {
    const g = theirTurn([F, { card: VN.mohji, rested: true }]);
    expect(g.power(at(g, 'p1', 'characters', VN.mohji))).toBe(4000);
  });

  it('the bonus decides a battle: a rested 3000 Character (now 4000) survives a 3000 attacker', () => {
    const g = pos(
      { characters: [F, { card: VN.mohji, rested: true }] },
      { characters: [VN.mohji] },
      'p2',
    );
    act(g, {
      type: 'attack',
      attacker: at(g, 'p2', 'characters', VN.mohji),
      target: at(g, 'p1', 'characters', VN.mohji),
    });
    endBattle(g);
    expect(g.zone('p1', 'characters')).toHaveLength(2);
  });
});
