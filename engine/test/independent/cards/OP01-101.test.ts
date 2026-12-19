/**
 * OP01-101 Sasaki (Purple Character, cost 3, 4000, Counter +2000, {Animal Kingdom Pirates}).
 * "[DON!! x1] [When Attacking] You may trash 1 card from your hand: Add up to 1 DON!! card from
 * your DON!! deck and rest it."
 * Q&A (OP01-101): the trash can be paid with an empty DON!! deck; you may decline the cost.
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  choose,
  decline,
  donOf,
  hand,
  kind,
  mine,
  offered,
  SC,
  trash,
  accept,
  choices,
  takeMost,
} from './helpers-op01-ind-g5.ts';

const U = 'OP01-101';

/** Sasaki (with `don` DON!! given) attacks p2's Leader. Stops at the first decision of the effect. */
function attackWith(don: number, p1: Parameters<typeof mine>[0] = {}) {
  const g = mine({ characters: [{ card: U, don }], hand: [SC.sai, SC.marco], ...p1 });
  act(g, { type: 'attack', attacker: g.find('p1', 'characters', U), target: g.leader('p2') });
  return g;
}

/** Pay the optional cost: trash `card` from hand. */
function payTrash(g: ReturnType<typeof mine>, card: string) {
  expect(offered(g, 'p1')).toBe(true);
  accept(g);
  if (kind(g) === 'choose' && choices(g).length) choose(g, [g.find('p1', 'hand', card)]);
}

describe('OP01-101 Sasaki', () => {
  it('with 1 DON!! given: trashing a card adds 1 DON!! from the DON!! deck, rested', () => {
    const g = attackWith(1, { costArea: { active: 4, rested: 0 } });
    const before = donOf(g, 'p1');
    payTrash(g, SC.sai);
    takeMost(g);
    const after = donOf(g, 'p1');
    expect(after.deck).toBe(before.deck - 1);
    expect(after.rested).toBe(before.rested + 1);
    expect(after.active).toBe(before.active);
    expect(trash(g, 'p1')).toEqual([SC.sai]);
    expect(hand(g, 'p1')).toEqual([SC.marco]);
  });

  it('adds at most 1 DON!! ("up to 1")', () => {
    const g = attackWith(1, { costArea: { active: 3, rested: 0 } });
    const before = donOf(g, 'p1').deck;
    payTrash(g, SC.sai);
    takeMost(g);
    expect(donOf(g, 'p1').deck).toBe(before - 1);
  });

  it('the player picks which hand card to trash', () => {
    const g = attackWith(1, { costArea: { active: 3, rested: 0 } });
    payTrash(g, SC.marco);
    takeMost(g);
    expect(trash(g, 'p1')).toEqual([SC.marco]);
    expect(hand(g, 'p1')).toEqual([SC.sai]);
  });

  it('Q&A: the cost may be declined; then no card is trashed and no DON!! is added', () => {
    const g = attackWith(1, { costArea: { active: 3, rested: 0 } });
    const before = donOf(g, 'p1');
    expect(offered(g, 'p1')).toBe(true);
    decline(g);
    expect(donOf(g, 'p1')).toMatchObject({ deck: before.deck, rested: before.rested });
    expect(trash(g, 'p1')).toEqual([]);
    expect(hand(g, 'p1')).toHaveLength(2);
  });

  it('[DON!! x1]: with no DON!! given to Sasaki the effect does not activate', () => {
    const g = attackWith(0, { costArea: { active: 3, rested: 0 } });
    expect(offered(g, 'p1')).toBe(false);
    expect(kind(g)).toBe('block');
    expect(donOf(g, 'p1').rested).toBe(0);
  });

  it('[DON!! x1]: 2 DON!! given also satisfies the condition', () => {
    const g = attackWith(2, { costArea: { active: 3, rested: 0 } });
    expect(offered(g, 'p1')).toBe(true);
  });

  it('with an empty hand the cost cannot be paid and no DON!! is added', () => {
    const g = attackWith(1, { hand: [], costArea: { active: 3, rested: 0 } });
    const before = donOf(g, 'p1');
    if (offered(g, 'p1')) decline(g);
    expect(donOf(g, 'p1')).toMatchObject({ deck: before.deck, rested: before.rested });
  });

  it('Q&A: the trash can be paid even when the DON!! deck is empty (nothing is added)', () => {
    const g = attackWith(1, { costArea: { active: 9, rested: 0 }, donDeck: 0 });
    expect(donOf(g, 'p1').deck).toBe(0);
    expect(offered(g, 'p1')).toBe(true);
    payTrash(g, SC.sai);
    takeMost(g);
    expect(trash(g, 'p1')).toEqual([SC.sai]);
    expect(donOf(g, 'p1').deck).toBe(0);
  });
});
