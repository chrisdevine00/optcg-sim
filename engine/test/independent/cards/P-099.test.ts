/**
 * P-099 Monkey.D.Luffy (Purple Character, cost 10, 12000, no Counter, {Straw Hat Crew}/{The Four Emperors}).
 * "[When Attacking] DON!! -10 (You may return the specified number of DON!! cards from your field to
 *  your DON!! deck.): Set this Character as active."
 * Rule used: DON!! -X may be paid with DON!! given to cards too (QA-GR); a "you may" cost can be declined.
 */
import { describe, expect, it } from 'vitest';
import {
  at,
  attack,
  canAttack,
  decision,
  decline,
  donOf,
  endBattle,
  kind,
  payDon,
  pos,
  VN,
  yesIfOptional,
} from './helpers-prest-ind-g2.ts';

const U = 'P-099';

describe('P-099 Monkey.D.Luffy', () => {
  it('attacking with 10 DON!! on my field: I may pay DON!! -10 (an optional cost)', () => {
    const g = pos({ characters: [U] });
    attack(g, at(g, 'p1', 'characters', U), g.leader('p2'));
    expect(kind(g)).toBe('optional');
  });

  it('paying DON!! -10: all 10 DON!! go back to the DON!! deck and Luffy is set active', () => {
    const g = pos({ characters: [U] });
    const id = at(g, 'p1', 'characters', U);
    attack(g, id, g.leader('p2'));
    yesIfOptional(g);
    payDon(g, 10, 'costActive');
    expect(donOf(g, 'p1')).toMatchObject({ deck: 10, active: 0, rested: 0, given: 0 });
    expect(g.card(id).rested).toBe(false);
  });

  it('declining: no DON!! returned and Luffy stays rested (the attack rested him)', () => {
    const g = pos({ characters: [U] });
    const id = at(g, 'p1', 'characters', U);
    attack(g, id, g.leader('p2'));
    decline(g);
    expect(donOf(g, 'p1')).toMatchObject({ deck: 0, active: 10 });
    expect(g.card(id).rested).toBe(true);
  });

  it('with only 9 DON!! on my field the cost cannot be paid: Luffy stays rested', () => {
    const g = pos({ characters: [U], costArea: { active: 9, rested: 0 } });
    const id = at(g, 'p1', 'characters', U);
    attack(g, id, g.leader('p2'));
    if (decision(g)?.kind === 'optional') decline(g);
    expect(g.card(id).rested).toBe(true);
    expect(donOf(g, 'p1').deck).toBe(1);
  });

  it('DON!! given to cards count towards the 10: 9 in the cost area + 1 given can pay it', () => {
    const g = pos({
      characters: [U],
      leader: { card: 'ST01-001', don: 1 },
      costArea: { active: 9, rested: 0 },
    });
    const id = at(g, 'p1', 'characters', U);
    attack(g, id, g.leader('p2'));
    expect(kind(g)).toBe('optional');
    yesIfOptional(g);
    payDon(g, 10, 'costActive');
    expect(donOf(g, 'p1')).toMatchObject({ deck: 10, given: 0 });
    expect(g.card(id).rested).toBe(false);
  });

  it('after the first battle, the active Luffy can attack again this turn', () => {
    const g = pos({ characters: [U] }, { characters: [{ card: VN.c3, rested: true }] });
    const id = at(g, 'p1', 'characters', U);
    attack(g, id, g.leader('p2'));
    yesIfOptional(g);
    payDon(g, 10, 'costActive');
    endBattle(g);
    expect(g.card(id).rested).toBe(false);
    expect(canAttack(g, id, g.leader('p2'))).toBe(true);
    expect(canAttack(g, id, at(g, 'p2', 'characters', VN.c3))).toBe(true);
  });

  it('without paying, Luffy cannot attack a second time (rested)', () => {
    const g = pos({ characters: [U] });
    const id = at(g, 'p1', 'characters', U);
    attack(g, id, g.leader('p2'));
    decline(g);
    endBattle(g);
    expect(canAttack(g, id, g.leader('p2'))).toBe(false);
  });

  it('the effect only sets Luffy active: his attack still goes ahead as declared (the Leader takes damage)', () => {
    const g = pos({ characters: [U] }, { life: [VN.mohji, VN.mohji, VN.mohji] });
    attack(g, at(g, 'p1', 'characters', U), g.leader('p2'));
    yesIfOptional(g);
    payDon(g, 10, 'costActive');
    endBattle(g);
    expect(g.zone('p2', 'life')).toHaveLength(2);
  });

  it('it does not trigger when another Character of mine attacks', () => {
    const g = pos({ characters: [U, VN.c3] });
    attack(g, at(g, 'p1', 'characters', VN.c3), g.leader('p2'));
    expect(kind(g)).not.toBe('optional');
  });
});
