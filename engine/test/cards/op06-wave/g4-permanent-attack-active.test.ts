/**
 * OP-06 wave, G4: a permanent "This Character can also attack your opponent's active Characters"
 * (OP06-110 Nekomamushi, under [DON!! x2]). The timed form (G32) already made the `attackActive`
 * modifier; the permanent makes it from the layers while the ability's conditions hold.
 * Planted on vanilla cards; each test but the controls fails with the gap reverted.
 */
import { describe, expect, it } from 'vitest';
import { withAbilities, type Ability } from '../../../src/testing.ts';
import { BLUE, game, PLAIN_BLUE, PLAIN_PURPLE, V } from '../helpers.ts';
import { canHit } from '../helpers-w4sb.ts';
import { errorsOf, expectValid } from '../m6b-w1/probe.ts';

const perm = {
  id: 'p',
  kind: 'permanent',
  conditions: [{ donGiven: 2 }],
  apply: [{ canAttackActive: { target: { from: 'self', owner: 'you' } } }],
} as unknown as Ability;

const mk = (don: number, ab: Ability = perm) => {
  const g = game(
    { leader: PLAIN_PURPLE, characters: [{ card: BLUE, don }], costArea: { active: 0, rested: 0 } },
    { leader: PLAIN_BLUE, characters: [V.c1, { card: V.c2, rested: true }] },
  );
  g.state = withAbilities(g.state, BLUE, [ab]);
  return g;
};
type G = ReturnType<typeof mk>;
const me = (g: G) => g.find('p1', 'characters', BLUE);
const active = (g: G) => g.find('p2', 'characters', V.c1);
const restedOne = (g: G) => g.find('p2', 'characters', V.c2);

describe('G4 a permanent "can also attack active Characters"', () => {
  it('validates; refuses a pick and a Stage', () => {
    expectValid([perm]);
    expect(
      errorsOf({
        ...perm,
        apply: [
          { canAttackActive: { target: { from: 'characters', owner: 'you', pick: { upTo: 1 } } } },
        ],
      }),
    ).not.toEqual([]);
    expect(
      errorsOf({
        ...perm,
        apply: [{ canAttackActive: { target: { from: 'stage', owner: 'you' } } }],
      }),
    ).not.toEqual([]);
  });

  it('with 2 DON!! given it may attack an active Character', () => {
    const g = mk(2);
    expect(canHit(g, me(g), active(g))).toBe(true);
  });

  it('with 1 DON!! given it may not; a rested Character and the Leader stay legal either way (control)', () => {
    const g = mk(1);
    expect(canHit(g, me(g), active(g))).toBe(false);
    expect(canHit(g, me(g), restedOne(g))).toBe(true);
    expect(canHit(g, me(g), g.leader('p2'))).toBe(true);
    const h = mk(2);
    expect(canHit(h, me(h), restedOne(h))).toBe(true);
  });

  it('only the card it names: the Leader gains nothing', () => {
    const g = mk(2);
    expect(canHit(g, g.leader('p1'), active(g))).toBe(false);
  });
});
