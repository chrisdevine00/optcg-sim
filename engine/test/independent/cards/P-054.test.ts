/**
 * P-054 Monkey.D.Garp (Blue Character, cost 6, 7000, Counter +1000).
 * Card text: "[DON!! x1] This Character cannot be K.O.'d in battle by \"Strike\" attribute cards."
 * Scenery: SC.strike7 (LittleOars Jr. OP02-020, cost 7, 9000, Strike) is a Strike attribute 10000/9000 Character; SC.slash8 (Shiki OP12-005, Slash) is of the other attribute.
 */
import { describe, expect, it } from 'vitest';
import {
  attack,
  C,
  inst,
  LD,
  passBlock,
  passCounter,
  playFromHand,
  side,
  SC,
  theirTurn,
} from './helpers-p2-ind-g1.ts';

const ME = 'P-054';
const SAME = SC.strike7; // Strike attribute attacker
const OTHER = SC.slash8; // other attribute attacker

/** p2's turn: p2's `atk` attacks my rested ME (with `don` DON!! attached); the battle is played out. */
function battle(atk: string, don: number) {
  const g = theirTurn(
    side(LD.luffy, C.gordon, { characters: [{ card: ME, rested: true, don }] }),
    side(LD.kaido, C.mohji, { characters: [atk] }),
  );
  attack(g, inst(g, 'p2', 'characters', atk), inst(g, 'p1', 'characters', ME));
  passBlock(g);
  passCounter(g);
  return g;
}
const mine = (g: ReturnType<typeof battle>) => g.zone('p1', 'characters').map((c) => c.card);

describe('P-054 Monkey.D.Garp: cannot be K.O.\'d in battle by "Strike" attribute cards', () => {
  it('with 1 DON!!: survives a battle against a stronger Strike attacker', () => {
    expect(mine(battle(SAME, 1))).toEqual([ME]);
  });

  it('with 2 DON!! it is still protected', () => {
    expect(mine(battle(SAME, 2))).toEqual([ME]);
  });

  it("[DON!! x1]: with no DON!! attached it is K.O.'d by the Strike attacker", () => {
    const g = battle(SAME, 0);
    expect(mine(g)).toEqual([]);
    expect(g.zone('p1', 'trash').map((c) => c.card)).toEqual([ME]);
  });

  it('a stronger attacker of the other attribute still K.O.s it, even with 1 DON!!', () => {
    const g = battle(OTHER, 1);
    expect(mine(g)).toEqual([]);
  });

  it('the protection is not damage prevention for the attacker: the attacker is not removed either', () => {
    const g = battle(SAME, 1);
    expect(g.zone('p2', 'characters').map((c) => c.card)).toEqual([SAME]);
  });

  it('it stays rested on the field after surviving (no side effect)', () => {
    const g = battle(SAME, 1);
    expect(g.card(inst(g, 'p1', 'characters', ME)).rested).toBe(true);
  });

  it("it is still K.O.'d by an effect (the text only covers K.O. in battle)", () => {
    const g = theirTurn(
      side(LD.luffy, C.gordon, { characters: [{ card: ME, rested: true, don: 1 }] }),
      side('ST02-001', C.mohji, { hand: ['OP18-040'], costArea: { active: 10, rested: 0 } }),
    );
    playFromHand(g, 'OP18-040');
    // OP18-040: K.O. up to 1 of the opponent's rested Characters with cost 7 or less.
    const picks = g.legal().filter((a) => a.type === 'pick');
    if (picks.length) g.act(picks[0] as never);
    if (g.legal().some((a) => a.type === 'done')) g.act({ type: 'done' });
    expect(mine(g)).toEqual([]);
  });

  it('an attack on my Leader by the Strike attacker is unaffected by this Character', () => {
    const g = theirTurn(
      side(LD.luffy, C.gordon, { characters: [{ card: ME, don: 1 }] }),
      side(LD.kaido, C.mohji, { characters: [SAME] }),
    );
    attack(g, inst(g, 'p2', 'characters', SAME), g.leader('p1'));
    passBlock(g);
    passCounter(g);
    expect(g.life('p1')).toBe(3);
  });

  it('a weaker Strike attacker does not K.O. it either way (sanity: no damage to it)', () => {
    const g = battle(SC.strike4, 1);
    expect(mine(g)).toEqual([ME]);
  });
});
