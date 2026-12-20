/**
 * ST01-007 Nami (Red Character, cost 1, 1000, Counter +1000, {Straw Hat Crew}).
 * "[Activate: Main] [Once Per Turn] Give up to 1 rested DON!! card to your Leader or 1 of your Characters."
 * Official Q&A: Nami may give a DON!! card to herself.
 */
import { describe, expect, it } from 'vitest';
import {
  abilities,
  activate,
  at,
  atMain,
  canActivate,
  choices,
  choose,
  chooseNone,
  don,
  endTurn,
  givenTo,
  kind,
  pos,
  SH,
  VN,
} from './helpers-st0109-ind-g1.ts';

const N = 'ST01-007';

const board = (rested = 5, nami: string | { card: string; playedThisTurn: boolean } = N) =>
  pos(
    { characters: [nami, SH.robin], costArea: { active: 10 - rested, rested } },
    { characters: [VN.c3] },
  );

describe('ST01-007 Nami', () => {
  it('gives 1 rested DON!! to my Leader', () => {
    const g = board();
    activate(g, at(g, 'p1', 'characters', N));
    choose(g, [g.leader('p1')]);
    expect(givenTo(g, g.leader('p1'))).toBe(1);
    expect(don(g, 'p1')).toMatchObject({ active: 5, rested: 4, given: 1 });
  });

  it('gives it to another of my Characters', () => {
    const g = board();
    const robin = at(g, 'p1', 'characters', SH.robin);
    activate(g, at(g, 'p1', 'characters', N));
    choose(g, [robin]);
    expect(givenTo(g, robin)).toBe(1);
    expect(g.power(robin)).toBe(6000);
  });

  it('Q&A: Nami may give the DON!! card to herself', () => {
    const g = board();
    const nami = at(g, 'p1', 'characters', N);
    activate(g, nami);
    expect(choices(g)).toContain(nami);
    choose(g, [nami]);
    expect(givenTo(g, nami)).toBe(1);
    expect(g.power(nami)).toBe(2000);
  });

  it("offers only my Leader and my own Characters, never the opponent's Character", () => {
    const g = board();
    activate(g, at(g, 'p1', 'characters', N));
    expect(choices(g).sort()).toEqual(
      [g.leader('p1'), at(g, 'p1', 'characters', N), at(g, 'p1', 'characters', SH.robin)].sort(),
    );
  });

  it('"up to 1": gives only one even with many rested DON!!', () => {
    const g = board(9);
    activate(g, at(g, 'p1', 'characters', N));
    choose(g, [g.leader('p1')]);
    expect(don(g, 'p1')).toMatchObject({ active: 1, rested: 8, given: 1 });
  });

  it('"up to": may choose nothing', () => {
    const g = board();
    activate(g, at(g, 'p1', 'characters', N));
    chooseNone(g);
    expect(don(g, 'p1')).toMatchObject({ active: 5, rested: 5, given: 0 });
  });

  it('[Once Per Turn]: not offered a second time that turn, offered again next turn', () => {
    const g = board();
    const nami = at(g, 'p1', 'characters', N);
    activate(g, nami);
    choose(g, [g.leader('p1')]);
    expect(abilities(g, nami)).toEqual([]);
    endTurn(g);
    endTurn(g);
    expect(atMain(g, 'p1')).toBe(true);
    expect(canActivate(g, nami)).toBe(true);
  });

  it('with only active DON!! (no rested ones) no DON!! card is given', () => {
    const g = board(0);
    activate(g, at(g, 'p1', 'characters', N));
    if (kind(g) === 'choose') choose(g, [g.leader('p1')]);
    expect(don(g, 'p1')).toMatchObject({ active: 10, rested: 0, given: 0 });
  });

  it('can be used the turn she is played (an [Activate: Main] is not an attack)', () => {
    const g = board(5, { card: N, playedThisTurn: true });
    const nami = at(g, 'p1', 'characters', N);
    expect(canActivate(g, nami)).toBe(true);
    activate(g, nami);
    choose(g, [nami]);
    expect(givenTo(g, nami)).toBe(1);
  });
});
