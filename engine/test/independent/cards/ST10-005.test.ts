/**
 * ST10-005 Jinbe (Character, Red, cost 2, 2000, Counter +2000, {Fish-Man}/{Straw Hat Crew}).
 * "[DON!! x1] [When Attacking] Give up to 1 of your opponent's Characters -2000 power during this turn."
 */
import { describe, expect, it } from 'vitest';
import {
  at,
  chooseNone,
  choose,
  choices,
  endBattle,
  endTurn,
  kind,
  pos,
  VN,
} from './helpers-st10-14-ind-g1.ts';
import { attack } from '../helpers.ts';

const U = 'ST10-005';

const game = (jinbeDon: number, p2chars: string[], p1: Record<string, unknown> = {}) =>
  pos(
    {
      characters: [{ card: U, don: jinbeDon }],
      costArea: { active: 10 - jinbeDon, rested: 0 },
      ...p1,
    },
    { characters: p2chars },
  );

describe('ST10-005 Jinbe', () => {
  it('with 1 DON!! attached: -2000 power on the chosen opponent Character', () => {
    const g = game(1, [VN.c3, VN.c4]);
    attack(g, at(g, 'p1', 'characters', U), g.leader('p2'));
    expect(kind(g)).toBe('choose');
    choose(g, [at(g, 'p2', 'characters', VN.c4)]);
    expect(g.power(at(g, 'p2', 'characters', VN.c4))).toBe(4000);
    expect(g.power(at(g, 'p2', 'characters', VN.c3))).toBe(5000);
  });

  it('with 2 DON!! attached it works too ("x1" means at least 1)', () => {
    const g = game(2, [VN.c3]);
    attack(g, at(g, 'p1', 'characters', U), g.leader('p2'));
    choose(g, [at(g, 'p2', 'characters', VN.c3)]);
    expect(g.power(at(g, 'p2', 'characters', VN.c3))).toBe(3000);
  });

  it('with no DON!! attached: nothing happens, the attack goes straight to the Block Step', () => {
    const g = game(0, [VN.c3]);
    attack(g, at(g, 'p1', 'characters', U), g.leader('p2'));
    expect(kind(g)).toBe('block');
    expect(g.power(at(g, 'p2', 'characters', VN.c3))).toBe(5000);
  });

  it("only the opponent's Characters can be chosen: not my own, not either Leader", () => {
    const g = game(1, [VN.c3], {
      characters: [{ card: U, don: 1 }, VN.c4],
      costArea: { active: 9, rested: 0 },
    });
    attack(g, at(g, 'p1', 'characters', U), g.leader('p2'));
    expect(choices(g)).toEqual([at(g, 'p2', 'characters', VN.c3)]);
  });

  it('"up to 1": may choose nothing', () => {
    const g = game(1, [VN.c3]);
    attack(g, at(g, 'p1', 'characters', U), g.leader('p2'));
    chooseNone(g);
    expect(g.power(at(g, 'p2', 'characters', VN.c3))).toBe(5000);
    expect(kind(g)).toBe('block');
  });

  it('choosing one Character does not reduce a second one', () => {
    const g = game(1, [VN.c3, VN.c3]);
    attack(g, at(g, 'p1', 'characters', U), g.leader('p2'));
    choose(g, [at(g, 'p2', 'characters', VN.c3, 0)]);
    expect(g.power(at(g, 'p2', 'characters', VN.c3, 1))).toBe(5000);
  });

  it('the reduction lasts the turn (still applied after the battle) and ends with it', () => {
    const g = game(1, [VN.c3]);
    attack(g, at(g, 'p1', 'characters', U), g.leader('p2'));
    choose(g, [at(g, 'p2', 'characters', VN.c3)]);
    endBattle(g);
    expect(g.power(at(g, 'p2', 'characters', VN.c3))).toBe(3000);
    endTurn(g);
    expect(g.power(at(g, 'p2', 'characters', VN.c3))).toBe(5000);
  });

  it('works when Jinbe attacks a rested Character instead of the Leader', () => {
    const g = pos(
      { characters: [{ card: U, don: 1 }], costArea: { active: 9, rested: 0 } },
      { characters: [{ card: VN.c1, rested: true }, VN.c4] },
    );
    attack(g, at(g, 'p1', 'characters', U), at(g, 'p2', 'characters', VN.c1));
    choose(g, [at(g, 'p2', 'characters', VN.c4)]);
    expect(g.power(at(g, 'p2', 'characters', VN.c4))).toBe(4000);
  });

  it('the reduced power counts in the battle: a 5000 Character at 3000 falls to Jinbe (2000 + 1000 DON!!)', () => {
    const g = pos(
      { characters: [{ card: U, don: 1 }], costArea: { active: 9, rested: 0 } },
      { characters: [{ card: VN.c3, rested: true }] },
    );
    attack(g, at(g, 'p1', 'characters', U), at(g, 'p2', 'characters', VN.c3));
    choose(g, [at(g, 'p2', 'characters', VN.c3)]);
    expect(g.power(at(g, 'p2', 'characters', VN.c3))).toBe(3000);
    endBattle(g);
    expect(g.zone('p2', 'characters')).toHaveLength(0);
  });

  it("no Characters on the opponent's side: no choice is offered", () => {
    const g = game(1, []);
    attack(g, at(g, 'p1', 'characters', U), g.leader('p2'));
    if (kind(g) === 'choose') chooseNone(g);
    expect(kind(g)).toBe('block');
  });
});
