/** OP04-024 Sugar. */
import { describe, expect, it } from 'vitest';
import {
  at,
  canPick,
  dec,
  DP_LEADER,
  expectDecision,
  isRested,
  mk,
  none,
  opp,
  pick,
  play,
  rested,
  trash,
  V,
  type Chars,
} from './helpers-op04g2.ts';

const ID = 'OP04-024';
/** OP05-011 Bartholomew Kuma: [On Play] K.O. up to 1 of your opponent's Characters with 2000 power or less. */
const KUMA = 'OP05-011';

describe('OP04-024 Sugar', () => {
  /** p2's turn: Sugar on p1's side, p2 has Characters to play. */
  const oppTurn = (p1leader: string, p1chars: Chars = [ID]) =>
    mk(
      { leader: p1leader, characters: p1chars },
      { hand: [V.c2, V.c3, KUMA], characters: [V.c1], costArea: { active: 10, rested: 0 } },
      opp,
    );

  it('[On Play]: rests up to 1 opposing Character with a cost of 4 or less (4 yes, 5 no), with no Leader type needed (Q16)', () => {
    const g = mk({ hand: [ID] }, { characters: [V.c4, V.c5] });
    play(g, ID);
    expect(canPick(g, at(g, 'p2', 'characters', V.c4))).toBe(true);
    expect(canPick(g, at(g, 'p2', 'characters', V.c5))).toBe(false);
    pick(g, [at(g, 'p2', 'characters', V.c4)]);
    expect(isRested(g, at(g, 'p2', 'characters', V.c4))).toBe(true);
    expect(isRested(g, at(g, 'p2', 'characters', V.c5))).toBe(false);
  });

  it("[Opponent's Turn] with a {Donquixote Pirates} Leader: when the opponent plays a Character, rests any opposing Character, then rests Sugar", () => {
    const g = oppTurn(DP_LEADER);
    play(g, V.c2);
    expectDecision(g, 'choose', 'p1');
    // Any opposing Character, not only the one just played, whatever its cost.
    expect(canPick(g, at(g, 'p2', 'characters', V.c1))).toBe(true);
    expect(canPick(g, at(g, 'p2', 'characters', V.c2))).toBe(true);
    expect(canPick(g, g.leader('p2'))).toBe(false);
    pick(g, [at(g, 'p2', 'characters', V.c2)]);
    expect(isRested(g, at(g, 'p2', 'characters', V.c2))).toBe(true);
    expect(isRested(g, at(g, 'p1', 'characters', ID))).toBe(true);
  });

  it('is Once Per Turn and not optional: the first Character played is the one that counts (Q15), the next one starts nothing', () => {
    const g = oppTurn(DP_LEADER);
    play(g, V.c2);
    none(g); // "up to 1": nothing chosen, but the effect has been used
    expect(isRested(g, at(g, 'p1', 'characters', ID))).toBe(true); // Sugar rests even with no target (R9)
    play(g, V.c3);
    expect(dec(g)?.kind).toBe('main');
    expect(isRested(g, at(g, 'p2', 'characters', V.c3))).toBe(false);
  });

  it('works while Sugar is rested (Q14)', () => {
    const g = oppTurn(DP_LEADER, [rested(ID)]);
    play(g, V.c2);
    expectDecision(g, 'choose', 'p1');
    pick(g, [at(g, 'p2', 'characters', V.c1)]);
    expect(isRested(g, at(g, 'p2', 'characters', V.c1))).toBe(true);
  });

  it('with another Leader nothing is rested, but the Once Per Turn is spent (R4: colon-less "If" is an effect condition)', () => {
    const g = oppTurn('ST03-001');
    play(g, V.c2);
    expect(dec(g)?.kind).toBe('main');
    expect(isRested(g, at(g, 'p1', 'characters', ID))).toBe(false);
    expect(isRested(g, at(g, 'p2', 'characters', V.c1))).toBe(false);
    // The ability did trigger (the Once Per Turn is spent) and its effect `if` failed; with fixed Leader
    // types the spent Once Per Turn has no visible consequence today.
  });

  it("does not resolve when the played Character's [On Play] K.O.s Sugar (Q17)", () => {
    const g = oppTurn(DP_LEADER);
    play(g, KUMA);
    // Kuma's [On Play] (p2) resolves first and K.O.s Sugar (power 0); Sugar's effect is then dropped.
    pick(g, [at(g, 'p1', 'characters', ID)]);
    expect(trash(g, 'p1')).toEqual([ID]);
    expect(dec(g)).toMatchObject({ kind: 'main', player: 'p2' });
    expect(isRested(g, at(g, 'p2', 'characters', V.c1))).toBe(false);
  });
});
