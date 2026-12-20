/** ST09-010 Portgas.D.Ace. */
import { describe, expect, it } from 'vitest';
import type { TestGame } from '../fixtures/index.ts';
import { mk } from './helpers-st1821.ts';
import { koBy } from './helpers-w3s.ts';
import {
  accept,
  dec,
  decline,
  endCounter,
  expectDecision,
  hand,
  option,
  passBlock,
  PURPLE,
  trash,
  V,
} from './helpers.ts';

const ID = 'ST09-010';
const LEFT = V.c1;
const RIGHT = V.c3;
const start = (life: string[] = [LEFT, V.c2, RIGHT]): TestGame =>
  mk(
    { characters: [ID], life },
    { characters: [V.c6], life: [PURPLE, PURPLE, PURPLE] },
    { turn: 4, activePlayer: 'p2' },
  );
/** p2's Character attacks the rested Ace (7000) with 9000 power. */
const battle = (life: string[]): TestGame => {
  const g = mk(
    { characters: [{ card: ID, rested: true }], life },
    { characters: [V.c7], life: [PURPLE, PURPLE, PURPLE] },
    { turn: 4, activePlayer: 'p2' },
  );
  g.act({
    type: 'attack',
    attacker: g.find('p2', 'characters', V.c7),
    target: g.find('p1', 'characters', ID),
  });
  passBlock(g);
  endCounter(g);
  return g;
};

describe('ST09-010 Portgas.D.Ace', () => {
  it('K.O. in battle: trashing the top Life card instead keeps Ace on the field', () => {
    const g = battle([LEFT, V.c2, RIGHT]);
    expectDecision(g, 'optional', 'p1');
    accept(g);
    option(g, 'top');
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([ID]);
    expect(trash(g, 'p1')).toEqual([LEFT]);
    expect(g.life('p1')).toBe(2);
    expect(hand(g, 'p1')).toEqual([]);
    expect(dec(g)?.kind).not.toBe('trigger'); // trashing a Life card is not damage
  });

  it('the bottom Life card may be trashed instead', () => {
    const g = battle([LEFT, V.c2, RIGHT]);
    accept(g);
    option(g, 'bottom');
    expect(trash(g, 'p1')).toEqual([RIGHT]);
    expect(g.zone('p1', 'characters')).toHaveLength(1);
  });

  it("declining: Ace is K.O.'d and the Life is untouched", () => {
    const g = battle([LEFT, V.c2, RIGHT]);
    decline(g);
    expect(g.zone('p1', 'characters')).toHaveLength(0);
    expect(trash(g, 'p1')).toEqual([ID]);
    expect(g.life('p1')).toBe(3);
  });

  it("QA-ST09 Q5: with no Life cards the replacement is not offered and Ace is K.O.'d", () => {
    const g = battle([]);
    expect(dec(g)?.kind).not.toBe('optional');
    expect(g.zone('p1', 'characters')).toHaveLength(0);
  });

  it('[Once Per Turn]: a second K.O. in the same turn is not replaced', () => {
    const g = start();
    koBy(g, 'p1', ID, 'p2');
    expectDecision(g, 'optional', 'p1');
    accept(g);
    option(g, 'top');
    expect(g.zone('p1', 'characters')).toHaveLength(1);
    koBy(g, 'p1', ID, 'p2');
    expect(dec(g)?.kind).not.toBe('optional');
    expect(g.zone('p1', 'characters')).toHaveLength(0);
    expect(g.life('p1')).toBe(2);
  });

  it('an effect K.O. is replaced too (any cause)', () => {
    const g = start();
    koBy(g, 'p1', ID, 'p2');
    accept(g);
    option(g, 'top');
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([ID]);
    expect(trash(g, 'p1')).toEqual([LEFT]);
  });

  it('with 1 Life card no end is asked: the card is trashed', () => {
    const g = start([LEFT]);
    koBy(g, 'p1', ID, 'p2');
    accept(g);
    expect(trash(g, 'p1')).toEqual([LEFT]);
    expect(g.zone('p1', 'characters')).toHaveLength(1);
  });
});
