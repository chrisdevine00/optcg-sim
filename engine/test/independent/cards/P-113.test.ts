/**
 * P-113 Jewelry Bonney (Yellow Character, cost 4, 4000, Counter +2000, {Bonney Pirates}).
 * "[DON!! x2] [Opponent's Turn] This Character gains [Blocker] and +2000 power.
 *  [Trigger] K.O. up to 1 of your opponent's Characters with a cost of 3 or less."
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  at,
  attack,
  blockers,
  chars,
  choose,
  chooseNone,
  endBattle,
  hand,
  kind,
  offered,
  passBlock,
  pos,
  VN,
} from './helpers-prest-ind-g2.ts';

const U = 'P-113';

/** Bonney with `don` DON!! attached (10 DON!! in total). */
const withDon = (don: number, who: 'p1' | 'p2' = 'p2', extra: string[] = []) =>
  pos(
    { characters: [{ card: U, don }, ...extra], costArea: { active: 10 - don, rested: 0 } },
    { characters: [VN.c3] },
    who,
  );

describe('P-113 Jewelry Bonney', () => {
  it("[DON!! x2] with 2 DON!! on the opponent's turn: +2000 power (6000) and [Blocker]", () => {
    const g = withDon(2);
    const b = at(g, 'p1', 'characters', U);
    expect(g.power(b)).toBe(6000);
    expect(g.card(b).keywords).toContain('Blocker');
  });

  it('with only 1 DON!!: no bonus (4000) and no [Blocker]', () => {
    const g = withDon(1);
    const b = at(g, 'p1', 'characters', U);
    expect(g.power(b)).toBe(4000);
    expect(g.card(b).keywords).not.toContain('Blocker');
  });

  it('with no DON!!: no bonus and no [Blocker]', () => {
    const g = withDon(0);
    const b = at(g, 'p1', 'characters', U);
    expect(g.power(b)).toBe(4000);
    expect(g.card(b).keywords).not.toContain('Blocker');
  });

  it('with 3 DON!! (more than 2): the bonus applies once, +2000 only', () => {
    const g = withDon(3);
    expect(g.power(at(g, 'p1', 'characters', U))).toBe(6000);
  });

  it('on my own turn with 2 DON!!: only the DON!! bonus (4000 + 2 x 1000 = 6000), no [Blocker]', () => {
    const g = withDon(2, 'p1');
    const b = at(g, 'p1', 'characters', U);
    expect(g.power(b)).toBe(6000);
    expect(g.card(b).keywords).not.toContain('Blocker');
  });

  it('the granted [Blocker] works: Bonney can block an attack on my Leader', () => {
    const g = withDon(2);
    attack(g, at(g, 'p2', 'characters', VN.c3), g.leader('p1'));
    expect(blockers(g)).toEqual([at(g, 'p1', 'characters', U)]);
  });

  it('with 1 DON!! she cannot block', () => {
    const g = withDon(1);
    attack(g, at(g, 'p2', 'characters', VN.c3), g.leader('p1'));
    expect(blockers(g)).toEqual([]);
  });

  it('the +2000 matters in battle: a rested Bonney with 2 DON!! survives a 5000 attacker', () => {
    const g = pos(
      { characters: [{ card: U, don: 2, rested: true }], costArea: { active: 8, rested: 0 } },
      { characters: [VN.c3] },
      'p2',
    );
    attack(g, at(g, 'p2', 'characters', VN.c3), at(g, 'p1', 'characters', U));
    endBattle(g);
    expect(chars(g, 'p1')).toEqual([U]);
  });

  describe('[Trigger] K.O. up to 1 opposing Character with cost 3 or less', () => {
    /** p2 hits my Leader; Bonney is the top Life card. Stops at the Trigger decision. */
    function revealed(p2chars: string[]) {
      const g = pos({ life: [U, VN.mohji, VN.mohji] }, { characters: [VN.c3, ...p2chars] }, 'p2');
      attack(g, at(g, 'p2', 'characters', VN.c3), g.leader('p1'));
      passBlock(g);
      act(g, { type: 'endCounter' });
      return g;
    }

    it('offers cost 3 (boundary) and lower, not cost 4', () => {
      const g = revealed([VN.c2, VN.c4]);
      act(g, { type: 'trigger', activate: true });
      expect(kind(g)).toBe('choose');
      expect(offered(g)).toEqual([VN.c3, VN.c2].sort());
    });

    it('K.O.s the chosen Character', () => {
      const g = revealed([VN.c2]);
      act(g, { type: 'trigger', activate: true });
      choose(g, [at(g, 'p2', 'characters', VN.c2)]);
      expect(chars(g, 'p2')).toEqual([VN.c3]);
    });

    it('"up to 1": may choose none', () => {
      const g = revealed([VN.c2]);
      act(g, { type: 'trigger', activate: true });
      chooseNone(g);
      expect(chars(g, 'p2')).toEqual([VN.c3, VN.c2]);
    });

    it('declining the [Trigger] puts Bonney in my hand and K.O.s nothing', () => {
      const g = revealed([VN.c2]);
      act(g, { type: 'trigger', activate: false });
      expect(hand(g)).toContain(U);
      expect(chars(g, 'p2')).toEqual([VN.c3, VN.c2]);
    });
  });
});
