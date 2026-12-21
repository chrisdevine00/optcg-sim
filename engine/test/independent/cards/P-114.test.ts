/**
 * P-114 Roronoa Zoro (Green Character, cost 4, 5000, Counter +1000, {Straw Hat Crew}/{Supernovas}).
 * "[Blocker]
 *  [End of Your Turn] If you have any active DON!! cards, set this Character as active."
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  at,
  atMain,
  attack,
  blockers,
  decision,
  endTurn,
  pos,
  swing,
  VN,
} from './helpers-prest-ind-g2.ts';

const U = 'P-114';

/** Zoro attacks p2's Leader (and so is rested) with `don` active DON!!, then I end my turn. */
function afterAttack(costArea: { active: number; rested: number }) {
  const g = pos({ characters: [U], costArea }, {});
  const id = at(g, 'p1', 'characters', U);
  swing(g, id, g.leader('p2'));
  expect(g.card(id).rested).toBe(true);
  endTurn(g);
  return { g, id };
}

describe('P-114 Roronoa Zoro', () => {
  it('[Blocker]: it can block an attack on my Leader', () => {
    const g = pos({ characters: [U] }, { characters: [VN.c3] }, 'p2');
    attack(g, at(g, 'p2', 'characters', VN.c3), g.leader('p1'));
    expect(blockers(g)).toEqual([at(g, 'p1', 'characters', U)]);
  });

  it('with active DON!! at the end of my turn, a rested Zoro is set active', () => {
    const { g, id } = afterAttack({ active: 5, rested: 5 });
    expect(decision(g)?.player).toBe('p2');
    expect(g.card(id).rested).toBe(false);
  });

  it('boundary: exactly 1 active DON!! is enough', () => {
    const { g, id } = afterAttack({ active: 1, rested: 9 });
    expect(g.card(id).rested).toBe(false);
  });

  it('no active DON!! (all rested): Zoro stays rested', () => {
    const { g, id } = afterAttack({ active: 0, rested: 10 });
    expect(g.card(id).rested).toBe(true);
  });

  it('DON!! given to characters are not active DON!!: Zoro stays rested', () => {
    const g = pos(
      {
        characters: [U, { card: VN.c3, don: 2 }],
        leader: { card: 'ST01-001', don: 2 },
        costArea: { active: 0, rested: 6 },
      },
      {},
    );
    const id = at(g, 'p1', 'characters', U);
    swing(g, id, g.leader('p2'));
    endTurn(g);
    expect(g.card(id).rested).toBe(true);
  });

  it('an active Zoro simply stays active', () => {
    const g = pos({ characters: [U] }, {});
    const id = at(g, 'p1', 'characters', U);
    endTurn(g);
    expect(g.card(id).rested).toBe(false);
  });

  it("because it is active again, Zoro can block on the opponent's turn after attacking on mine", () => {
    const g = pos({ characters: [U], costArea: { active: 5, rested: 5 } }, { characters: [VN.c3] });
    swing(g, at(g, 'p1', 'characters', U), g.leader('p2'));
    endTurn(g);
    expect(atMain(g, 'p2')).toBe(true);
    attack(g, at(g, 'p2', 'characters', VN.c3), g.leader('p1'));
    expect(blockers(g)).toEqual([at(g, 'p1', 'characters', U)]);
  });

  it('the effect is only at the end of my turn: it does not set Zoro active in the middle of my turn', () => {
    const g = pos({ characters: [U], costArea: { active: 5, rested: 5 } }, {});
    const id = at(g, 'p1', 'characters', U);
    swing(g, id, g.leader('p2'));
    expect(g.card(id).rested).toBe(true);
    expect(atMain(g, 'p1')).toBe(true);
  });

  it('a Zoro that blocks on the opponent turn is rested after the block (his effect is not for blocks)', () => {
    const g = pos({ characters: [U], costArea: { active: 5, rested: 0 } }, {}, 'p2');
    const id = at(g, 'p1', 'characters', U);
    attack(g, g.leader('p2'), g.leader('p1'));
    act(g, { type: 'block', blocker: id });
    expect(g.card(id).rested).toBe(true);
  });
});
