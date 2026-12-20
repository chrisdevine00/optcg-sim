/**
 * P-039 Bellamy (Yellow Character, cost 5, 6000, no Counter, Strike, {Bellamy Pirates}).
 * "[Banish] (When this card deals damage, the target card is trashed without activating its Trigger.)"
 * "[DON!! x2] If you have 0 Life cards, this Character gains +2000 power."
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  at,
  attackLeader,
  endBattle,
  kind,
  passBlock,
  pos,
  trash,
  TRIGGER_SPEED,
  VN,
} from './helpers-st0109-ind-g7.ts';

const B = 'P-039';

const power = (g: ReturnType<typeof pos>) => g.power(at(g, 'p1', 'characters', B));

function withDon(don: number, life: string[], who: 'p1' | 'p2' = 'p1') {
  return pos(
    { characters: [{ card: B, don }], costArea: { active: 10 - don, rested: 0 }, life },
    {},
    who,
  );
}

describe('P-039 Bellamy', () => {
  it('[Banish]: a damaged Life card with a [Trigger] goes to the trash and the Trigger is not offered', () => {
    const g = pos({ characters: [B] }, { life: [TRIGGER_SPEED, VN.mohji, VN.mohji] });
    attackLeader(g, at(g, 'p1', 'characters', B));
    passBlock(g);
    if (kind(g) === 'counter') act(g, { type: 'endCounter' });
    expect(kind(g)).not.toBe('trigger');
    expect(trash(g, 'p2')).toEqual([TRIGGER_SPEED]);
    expect(g.zone('p2', 'life')).toHaveLength(2);
    expect(g.zone('p2', 'hand')).toHaveLength(0);
  });

  it('control: a Character without [Banish] (6000 Hajrudin) lets the Trigger be offered', () => {
    const g = pos({ characters: [VN.c4] }, { life: [TRIGGER_SPEED, VN.mohji, VN.mohji] });
    attackLeader(g, at(g, 'p1', 'characters', VN.c4));
    passBlock(g);
    if (kind(g) === 'counter') act(g, { type: 'endCounter' });
    expect(kind(g)).toBe('trigger');
  });

  it('[Banish] on a normal Life card: it is trashed, not added to the hand', () => {
    const g = pos({ characters: [B] }, { life: [VN.mohji, VN.mohji, VN.mohji] });
    attackLeader(g, at(g, 'p1', 'characters', B));
    endBattle(g);
    expect(trash(g, 'p2')).toEqual([VN.mohji]);
    expect(g.zone('p2', 'hand')).toHaveLength(0);
    expect(g.zone('p2', 'life')).toHaveLength(2);
  });

  it('2 DON!! and 0 Life: 6000 + 2000 (DON!!) + 2000 = 10000', () => {
    expect(power(withDon(2, []))).toBe(10000);
  });

  it('2 DON!! and 1 Life: no +2000 (6000 + 2000 = 8000)', () => {
    expect(power(withDon(2, [VN.mohji]))).toBe(8000);
  });

  it('1 DON!! and 0 Life: DON!! x2 is not met (6000 + 1000 = 7000)', () => {
    expect(power(withDon(1, []))).toBe(7000);
  });

  it('3 DON!! and 0 Life: x2 is a minimum, bonus applies (6000 + 3000 + 2000 = 11000)', () => {
    expect(power(withDon(3, []))).toBe(11000);
  });

  it("the +2000 has no [Your Turn] limit: on the opponent's turn 2 DON!! and 0 Life give 8000", () => {
    expect(power(withDon(2, [], 'p2'))).toBe(8000);
  });

  it("only your own Life counts: the opponent's 0 Life does not give the bonus", () => {
    const g = pos(
      { characters: [{ card: B, don: 2 }], costArea: { active: 8, rested: 0 }, life: [VN.mohji] },
      { life: [] },
    );
    expect(power(g)).toBe(8000);
  });
});
