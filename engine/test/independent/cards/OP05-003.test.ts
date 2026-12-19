/**
 * OP05-003 Inazuma (Character, Red, cost 3, 4000, Counter +1000, Revolutionary Army).
 *
 * Card text: "If you have a Character with 7000 power or more other than this Character, this
 * Character gains [Rush]."
 * Q&A: Q3 (the Rush is tied to the condition at the time of attacking), Q5 (battle proceeds as is if
 * the condition is lost mid-battle), Q6 (gaining the 7000 Character later in the turn gives Rush).
 */
import { describe, expect, it } from 'vitest';
import { canAttack, play, attackTargets } from '../helpers.ts';
import { accept, offered, VAN } from './kit.ts';
import { mg, SC } from './helpers-op05-ind-g1.ts';

const INA = 'OP05-003';
const placed = { card: INA, playedThisTurn: true };

describe('OP05-003 Inazuma: Rush while I have another Character with 7000 power or more', () => {
  it('with Kingdew (7000) on my field, Inazuma played this turn can attack the Leader', () => {
    const g = mg(SC.dragon, { characters: [VAN.kingdew, placed] });
    expect(canAttack(g, g.find('p1', 'characters', INA), g.leader('p2'))).toBe(true);
  });

  it('with no 7000 Character, Inazuma played this turn cannot attack', () => {
    const g = mg(SC.dragon, { characters: [VAN.marco, placed] });
    expect(attackTargets(g, g.find('p1', 'characters', INA))).toEqual([]);
  });

  it('a 6000 Character is not enough', () => {
    const g = mg(SC.dragon, { characters: [VAN.hajrudin, placed] });
    expect(canAttack(g, g.find('p1', 'characters', INA), g.leader('p2'))).toBe(false);
  });

  it('"other than this Character": Inazuma at 7000 itself (3 DON) gets no Rush', () => {
    const g = mg(SC.dragon, { characters: [{ ...placed, don: 3 }] });
    const ina = g.find('p1', 'characters', INA);
    expect(g.power(ina)).toBe(7000);
    expect(canAttack(g, ina, g.leader('p2'))).toBe(false);
  });

  it('a Character raised to 7000 by DON!! given counts (Marco 5000 + 2 DON)', () => {
    const g = mg(SC.dragon, { characters: [{ card: VAN.marco, don: 2 }, placed] });
    expect(canAttack(g, g.find('p1', 'characters', INA), g.leader('p2'))).toBe(true);
  });

  it('a rested 7000 Character still counts', () => {
    const g = mg(SC.dragon, { characters: [{ card: VAN.kingdew, rested: true }, placed] });
    expect(canAttack(g, g.find('p1', 'characters', INA), g.leader('p2'))).toBe(true);
  });

  it('the opponent’s 7000 Character does not count (it must be mine)', () => {
    const g = mg(SC.dragon, { characters: [placed] }, { characters: [VAN.kingdew] });
    expect(canAttack(g, g.find('p1', 'characters', INA), g.leader('p2'))).toBe(false);
  });

  it('Rush also allows attacking an opposing rested Character', () => {
    const g = mg(
      SC.dragon,
      { characters: [VAN.kingdew, placed] },
      { characters: [{ card: VAN.sai, rested: true }] },
    );
    const sai = g.find('p2', 'characters', VAN.sai);
    expect(attackTargets(g, g.find('p1', 'characters', INA))).toContain(sai);
  });

  it('Q6: played with no 7000 Character, then a 7000 Character is played this turn: Inazuma can attack', () => {
    const g = mg(SC.dragon, { hand: [INA, VAN.kingdew], costArea: { active: 8, rested: 0 } });
    play(g, g.find('p1', 'hand', INA));
    if (offered(g, 'p1')) accept(g);
    expect(canAttack(g, g.find('p1', 'characters', INA), g.leader('p2'))).toBe(false);
    play(g, g.find('p1', 'hand', VAN.kingdew));
    if (offered(g, 'p1')) accept(g);
    expect(canAttack(g, g.find('p1', 'characters', INA), g.leader('p2'))).toBe(true);
  });
});
