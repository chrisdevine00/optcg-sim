/**
 * ST07-004 Charlotte Snack (Yellow Character, cost 5, 6000, {Big Mom Pirates}).
 * "[DON!! x1] [When Attacking] You may add 1 card from the top or bottom of your Life cards to your hand:
 *  This Character gains [Banish] and +1000 power during this battle."
 * Scenery: ST06-014 Shockwave has a [Trigger] (K.O. up to 1 Character cost 4 or less): a Life card with a [Trigger].
 */
import { describe, expect, it } from 'vitest';
import {
  accept,
  at,
  attack,
  decline,
  hand,
  kind,
  LIFE,
  option,
  pos,
  resolveHits,
  trash,
  VN,
  atMain,
  act,
  passBlock,
} from './helpers-st0109-ind-g4.ts';

const U = 'ST07-004';
const SHOCK = 'ST06-014';

function game(life: string[], don = 1, oppLife: string[] = [VN.c1, VN.c1, VN.c1]) {
  const g = pos(
    { characters: [{ card: U, don }], life, costArea: { active: 10 - don, rested: 0 } },
    { life: oppLife, characters: [VN.c4] },
  );
  attack(g, at(g, 'p1', 'characters', U), g.leader('p2'));
  return g;
}

const lifeIds = (g: ReturnType<typeof pos>, p: 'p1' | 'p2' = 'p1') =>
  g.zone(p, 'life').map((c) => c.card);

describe('ST07-004 Charlotte Snack', () => {
  it('pay 1 Life card (top) to hand: gains [Banish] and +1000 power (7000 -> 8000 with the 1 DON!! given) during the battle', () => {
    const g = game([...LIFE]);
    expect(kind(g)).toBe('optional');
    accept(g);
    option(g, 'top');
    const snack = at(g, 'p1', 'characters', U);
    expect(g.card(snack).keywords).toContain('Banish');
    expect(g.card(snack).power).toBe(8000);
    expect(lifeIds(g)).toEqual([LIFE[1], LIFE[2]]);
    expect(hand(g)).toEqual([LIFE[0]]);
  });

  it('the Life card may come from the bottom', () => {
    const g = game([...LIFE]);
    accept(g);
    option(g, 'bottom');
    expect(hand(g)).toEqual([LIFE[2]]);
    expect(lifeIds(g)).toEqual([LIFE[0], LIFE[1]]);
    expect(g.card(at(g, 'p1', 'characters', U)).power).toBe(8000);
  });

  it('"You may": declining gives no Banish and no power, Life stays', () => {
    const g = game([...LIFE]);
    decline(g);
    const snack = at(g, 'p1', 'characters', U);
    expect(g.card(snack).keywords).not.toContain('Banish');
    expect(g.card(snack).power).toBe(7000);
    expect(lifeIds(g)).toEqual([...LIFE]);
  });

  it('[DON!! x1]: with no DON!! attached the effect is not offered', () => {
    const g = game([...LIFE], 0);
    expect(kind(g)).not.toBe('optional');
    expect(g.card(at(g, 'p1', 'characters', U)).power).toBe(6000);
    expect(lifeIds(g)).toEqual([...LIFE]);
  });

  it('with 0 Life the cost cannot be paid: no Banish, no +1000', () => {
    const g = game([]);
    if (kind(g) === 'optional') {
      expect(g.legal().some((a) => a.type === 'optional' && a.accept)).toBe(false);
      decline(g);
    }
    expect(g.card(at(g, 'p1', 'characters', U)).keywords).not.toContain('Banish');
    expect(g.card(at(g, 'p1', 'characters', U)).power).toBe(7000);
  });

  it('[Banish]: the damaged Life card is trashed and its [Trigger] does not activate', () => {
    const g = game([...LIFE], 1, [SHOCK, VN.c1, VN.c1]);
    accept(g);
    option(g, 'top');
    resolveHits(g, true);
    expect(trash(g, 'p2')).toEqual([SHOCK]);
    expect(lifeIds(g, 'p2')).toHaveLength(2);
    expect(hand(g, 'p2')).toEqual([]);
    expect(at(g, 'p1', 'characters', U)).toBeTruthy(); // Snack was not K.O.d by a Trigger
    expect(atMain(g)).toBe(true);
  });

  it('control, without the effect: the same [Trigger] Life card goes to the opponent hand and asks to activate', () => {
    const g = game([...LIFE], 1, [SHOCK, VN.c1, VN.c1]);
    decline(g);
    passBlock(g);
    act(g, { type: 'endCounter' });
    expect(kind(g)).toBe('trigger');
  });

  it('the bonuses last only during this battle', () => {
    const g = game([...LIFE]);
    accept(g);
    option(g, 'top');
    resolveHits(g);
    const snack = at(g, 'p1', 'characters', U);
    expect(g.card(snack).keywords).not.toContain('Banish');
    expect(g.card(snack).power).toBe(7000);
  });
});
