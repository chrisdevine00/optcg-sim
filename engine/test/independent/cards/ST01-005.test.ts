/**
 * ST01-005 Jinbe (Red Character, cost 3, 5000, no Counter, {Fish-Man}/{Straw Hat Crew}).
 * "[DON!! x1] [When Attacking] Up to 1 of your Leader or Character cards other than this card gains
 * +1000 power during this turn."
 * Official Q&A: with 2 Jinbe, one may target the other ("other than this card", not the name).
 */
import { describe, expect, it } from 'vitest';
import {
  at,
  atMain,
  choices,
  choose,
  chooseNone,
  endBattle,
  endTurn,
  hitLeader,
  kind,
  pos,
  VN,
} from './helpers-st0109-ind-g1.ts';

const J = 'ST01-005';

const jinbe = (don: number, others: string[] = [VN.c3], opp: string[] = []) =>
  pos(
    { characters: [{ card: J, don }, ...others], costArea: { active: 10 - don, rested: 0 } },
    { characters: opp },
  );

describe('ST01-005 Jinbe', () => {
  it("with 1 DON!!: attacking offers my Leader and my other Characters, not Jinbe, not the opponent's", () => {
    const g = jinbe(1, [VN.c3], [VN.c2]);
    hitLeader(g, at(g, 'p1', 'characters', J));
    expect(kind(g)).toBe('choose');
    expect(choices(g).sort()).toEqual([g.leader('p1'), at(g, 'p1', 'characters', VN.c3)].sort());
  });

  it('the chosen Leader gains +1000 (5000 -> 6000)', () => {
    const g = jinbe(1);
    hitLeader(g, at(g, 'p1', 'characters', J));
    choose(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(6000);
  });

  it('the chosen other Character gains +1000 (5000 -> 6000), Leader unchanged', () => {
    const g = jinbe(1);
    const marco = at(g, 'p1', 'characters', VN.c3);
    hitLeader(g, at(g, 'p1', 'characters', J));
    choose(g, [marco]);
    expect(g.power(marco)).toBe(6000);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('"during this turn": the bonus lasts after the battle ends', () => {
    const g = jinbe(1);
    hitLeader(g, at(g, 'p1', 'characters', J));
    choose(g, [g.leader('p1')]);
    endBattle(g);
    expect(atMain(g, 'p1')).toBe(true);
    expect(g.power(g.leader('p1'))).toBe(6000);
  });

  it('the bonus is gone on the next turn', () => {
    const g = jinbe(1);
    hitLeader(g, at(g, 'p1', 'characters', J));
    choose(g, [g.leader('p1')]);
    endBattle(g);
    endTurn(g);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('"up to 1": may choose nobody', () => {
    const g = jinbe(1);
    hitLeader(g, at(g, 'p1', 'characters', J));
    chooseNone(g);
    expect(g.power(g.leader('p1'))).toBe(5000);
    expect(g.power(at(g, 'p1', 'characters', VN.c3))).toBe(5000);
  });

  it('without DON!! given there is no effect and no choice', () => {
    const g = jinbe(0);
    hitLeader(g, at(g, 'p1', 'characters', J));
    expect(kind(g)).not.toBe('choose');
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('Q&A: with two Jinbe, one can give the other +1000', () => {
    const g = pos({ characters: [{ card: J, don: 1 }, J], costArea: { active: 9, rested: 0 } }, {});
    const first = at(g, 'p1', 'characters', J, 0);
    const second = at(g, 'p1', 'characters', J, 1);
    hitLeader(g, first);
    expect(choices(g)).toContain(second);
    expect(choices(g)).not.toContain(first);
    choose(g, [second]);
    expect(g.power(second)).toBe(6000);
  });

  it('with no other Character and 1 DON!!: only my Leader is offered', () => {
    const g = jinbe(1, []);
    hitLeader(g, at(g, 'p1', 'characters', J));
    expect(choices(g)).toEqual([g.leader('p1')]);
  });
});
