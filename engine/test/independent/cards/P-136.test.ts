/**
 * P-136 Usopp (Red Character, cost 1, 2000, Counter +2000, {Straw Hat Crew}).
 * "[Activate: Main] You may rest this Character: Give up to 1 rested DON!! card to your
 *  {Straw Hat Crew} type Leader or 1 of your {Straw Hat Crew} type Characters."
 */
import { describe, expect, it } from 'vitest';
import {
  abilities,
  activate,
  at,
  choose,
  chooseNone,
  donOf,
  kind,
  LD,
  offered,
  pos,
  VN,
} from './helpers-prest-ind-g2.ts';

const U = 'P-136';
const RESTED5 = { active: 5, rested: 5 };

describe('P-136 Usopp', () => {
  it('rests Usopp and gives a rested DON!! to my {Straw Hat Crew} Leader', () => {
    const g = pos({ characters: [U], costArea: RESTED5 });
    activate(g, at(g, 'p1', 'characters', U));
    expect(g.card(at(g, 'p1', 'characters', U)).rested).toBe(true);
    choose(g, [g.leader('p1')]);
    expect(g.card(g.leader('p1')).don).toBe(1);
    expect(donOf(g, 'p1')).toMatchObject({ active: 5, rested: 4, given: 1 });
  });

  it('can give it to one of my {Straw Hat Crew} Characters', () => {
    const g = pos({ characters: [U, VN.c1], costArea: RESTED5 });
    activate(g, at(g, 'p1', 'characters', U));
    choose(g, [at(g, 'p1', 'characters', VN.c1)]);
    expect(g.card(at(g, 'p1', 'characters', VN.c1)).don).toBe(1);
  });

  it('a Character without the {Straw Hat Crew} type is not offered', () => {
    const g = pos({ characters: [U, VN.c1, VN.c3], costArea: RESTED5 });
    activate(g, at(g, 'p1', 'characters', U));
    expect(kind(g)).toBe('choose');
    expect(offered(g)).toEqual([LD.luffy, U, VN.c1].sort());
  });

  it('a Leader without the {Straw Hat Crew} type is not offered', () => {
    const g = pos({ leader: LD.kaido, characters: [U, VN.c1], costArea: RESTED5 });
    activate(g, at(g, 'p1', 'characters', U));
    expect(offered(g)).toEqual([U, VN.c1].sort());
  });

  it('"up to 1": may give nothing; the rest cost was still paid', () => {
    const g = pos({ characters: [U], costArea: RESTED5 });
    activate(g, at(g, 'p1', 'characters', U));
    chooseNone(g);
    expect(donOf(g, 'p1').given).toBe(0);
    expect(g.card(at(g, 'p1', 'characters', U)).rested).toBe(true);
  });

  it('a rested Usopp cannot activate (the cost cannot be paid)', () => {
    const g = pos({ characters: [{ card: U, rested: true }], costArea: RESTED5 });
    expect(abilities(g, at(g, 'p1', 'characters', U))).toEqual([]);
  });

  it('the given DON!! comes from the rested ones; active DON!! stay as they are', () => {
    const g = pos({ characters: [U], costArea: { active: 8, rested: 2 } });
    activate(g, at(g, 'p1', 'characters', U));
    choose(g, [g.leader('p1')]);
    expect(donOf(g, 'p1')).toMatchObject({ active: 8, rested: 1, given: 1 });
  });

  it('can be activated on the turn it is played (resting is a cost, not an attack)', () => {
    const g = pos({
      characters: [{ card: U, playedThisTurn: true }],
      costArea: RESTED5,
    });
    expect(abilities(g, at(g, 'p1', 'characters', U))).toHaveLength(1);
  });
});
