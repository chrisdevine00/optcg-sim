/**
 * ST01-002 Usopp (Red Character, cost 2, 2000, Counter +1000, {Straw Hat Crew}).
 * "[DON!! x2] [When Attacking] Your opponent cannot activate a [Blocker] Character that has 5000 or
 * more power during this battle." [Trigger] Play this card.
 * Official Q&A: the restriction is only for the battle of this attack.
 */
import { describe, expect, it } from 'vitest';
import {
  at,
  blockers,
  BL,
  endBattle,
  hitLeader,
  kind,
  passBlock,
  pos,
  VN,
} from './helpers-st0109-ind-g1.ts';

const U = 'ST01-002';

const usopp = (don: number, opp: string[], mine: string[] = []) =>
  pos(
    {
      characters: [{ card: U, don }, ...mine],
      costArea: { active: 10 - don, rested: 0 },
    },
    { characters: opp },
  );

describe('ST01-002 Usopp', () => {
  it('with 2 DON!!: a 5000 power [Blocker] cannot be activated (the boundary)', () => {
    const g = usopp(2, [BL.b5000]);
    hitLeader(g, at(g, 'p1', 'characters', U));
    expect(blockers(g)).toEqual([]);
  });

  it('with 2 DON!!: a 4000 power [Blocker] can still block', () => {
    const g = usopp(2, [BL.b4000]);
    hitLeader(g, at(g, 'p1', 'characters', U));
    expect(kind(g)).toBe('block');
    expect(blockers(g)).toEqual([at(g, 'p2', 'characters', BL.b4000)]);
  });

  it('with 2 DON!!: of a 5000 and a 4000 [Blocker] only the 4000 one is offered', () => {
    const g = usopp(2, [BL.b5000, BL.b4000]);
    hitLeader(g, at(g, 'p1', 'characters', U));
    expect(blockers(g)).toEqual([at(g, 'p2', 'characters', BL.b4000)]);
  });

  it('a [Blocker] with more than 5000 power (7000) cannot block either', () => {
    const g = usopp(2, ['ST02-013']);
    hitLeader(g, at(g, 'p1', 'characters', U));
    expect(blockers(g)).toEqual([]);
  });

  it('with only 1 DON!! the effect is off: the 5000 [Blocker] may block', () => {
    const g = usopp(1, [BL.b5000]);
    hitLeader(g, at(g, 'p1', 'characters', U));
    expect(blockers(g)).toEqual([at(g, 'p2', 'characters', BL.b5000)]);
  });

  it('with no DON!! the effect is off too', () => {
    const g = usopp(0, [BL.b5000]);
    hitLeader(g, at(g, 'p1', 'characters', U));
    expect(blockers(g)).toEqual([at(g, 'p2', 'characters', BL.b5000)]);
  });

  it('3 DON!! (at least 2) still triggers it', () => {
    const g = usopp(3, [BL.b5000]);
    hitLeader(g, at(g, 'p1', 'characters', U));
    expect(blockers(g)).toEqual([]);
  });

  it("Q&A: only this battle. After it ends, another Character's attack can be blocked by the 5000 [Blocker]", () => {
    const g = usopp(2, [BL.b5000], [VN.c3]);
    hitLeader(g, at(g, 'p1', 'characters', U));
    passBlock(g);
    endBattle(g);
    hitLeader(g, at(g, 'p1', 'characters', VN.c3));
    expect(kind(g)).toBe('block');
    expect(blockers(g)).toEqual([at(g, 'p2', 'characters', BL.b5000)]);
  });

  it('the attack goes through when the only 5000+ [Blocker] is locked out: 2000+2000 power vs Leader 5000 deals no damage', () => {
    const g = usopp(2, [BL.b5000]);
    hitLeader(g, at(g, 'p1', 'characters', U));
    passBlock(g);
    endBattle(g);
    // 4000 power does not reach the 5000 Leader, so no Life is lost.
    expect(g.zone('p2', 'life')).toHaveLength(3);
  });
});
