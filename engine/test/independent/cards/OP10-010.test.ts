/**
 * OP10-010 Chadros.Higelyges (Brownbeard) (Red Character, cost 3, 5000, no Counter, {Punk Hazard}/{Brownbeard Pirates}).
 * "[When Attacking] If you have 1 or less Characters with 6000 power or more, this Character gains
 *  +1000 power during this turn."
 */
import { describe, expect, it } from 'vitest';
import { act, at, atMain, endBattle, endTurn, pos, type Side, VN } from './helpers-held-ind-gA.ts';

const C = 'OP10-010';

/** p1 attacks p2's Leader with Chadros; returns the game at the Block Step, p2's turn untouched. */
function swing(p1chars: Side['characters'], p2chars: string[] = []) {
  const g = pos(
    { characters: p1chars, costArea: { active: 8, rested: 0 } },
    { characters: p2chars },
  );
  act(g, { type: 'attack', attacker: at(g, 'p1', 'characters', C), target: g.leader('p2') });
  return g;
}
const power = (g: ReturnType<typeof pos>) => g.power(at(g, 'p1', 'characters', C));

describe('OP10-010 Chadros.Higelyges (Brownbeard)', () => {
  it('no other Character with 6000+: gains +1000 (5000 -> 6000)', () => {
    const g = swing([C]);
    expect(power(g)).toBe(6000);
  });

  it('exactly one other Character with 6000 power: still "1 or less", so +1000', () => {
    const g = swing([C, VN.c4]); // Hajrudin 6000
    expect(power(g)).toBe(6000);
  });

  it('two other Characters with 6000+: no bonus', () => {
    const g = swing([C, VN.c4, VN.c6]); // 6000 and 8000
    expect(power(g)).toBe(5000);
  });

  it('Characters below 6000 power (5000, 4000) are not counted', () => {
    const g = swing([C, VN.c3, VN.c3, VN.c2]);
    expect(power(g)).toBe(6000);
  });

  it('boundary: a 6000 power Character counts, a 5000 one does not (6000 + 5000 + 5000 -> bonus)', () => {
    const g = swing([C, VN.c4, VN.c3, VN.c3]);
    expect(power(g)).toBe(6000);
  });

  it('Q&A: Chadros itself with 6000 power from DON!! is the only 6000+ Character: the bonus still applies', () => {
    const g = swing([{ card: C, don: 1 }]);
    // 5000 + 1000 (DON!!) + 1000 (this effect).
    expect(power(g)).toBe(7000);
  });

  it('Chadros with 6000 power from DON!! plus one other 6000 Character is 2 Characters: no bonus', () => {
    const g = swing([{ card: C, don: 1 }, VN.c4]);
    expect(power(g)).toBe(6000);
  });

  it("the opponent's Characters with 6000+ are not counted", () => {
    const g = swing([C], [VN.c4, VN.c6, VN.c8]);
    expect(power(g)).toBe(6000);
  });

  it('the bonus lasts for the turn: still +1000 after the battle, gone on the next turn', () => {
    const g = swing([C]);
    endBattle(g);
    expect(atMain(g)).toBe(true);
    expect(power(g)).toBe(6000);
    endTurn(g); // p2's turn
    endTurn(g); // back to p1
    expect(g.power(at(g, 'p1', 'characters', C))).toBe(5000);
  });
});
