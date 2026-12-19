/**
 * OP-04 wave, G3: "This Character's base power becomes the same as the power of your opponent's
 * attacking Leader or Character during this turn" (OP04-069 Mr.2.Bon.Kurei(Bentham)). The number
 * `{ attackerPower: true }` reads the attacking card's current power, only in an
 * [On Your Opponent's Attack]. Planted on vanilla cards; each test but the controls fails with the
 * gap reverted.
 */
import { describe, expect, it } from 'vitest';
import { withAbilities, type Ability } from '../../../src/testing.ts';
import { game, PLAIN_BLUE, PLAIN_PURPLE, V } from '../helpers.ts';
import { errorsOf, expectValid } from '../m6b-w1/probe.ts';

const copy = (when: string = 'onOpponentAttack') =>
  ({
    id: 'w',
    kind: 'auto',
    when: [when],
    effect: [
      {
        do: {
          setBasePower: {
            target: { from: 'self', owner: 'you' },
            value: { attackerPower: true },
            duration: 'thisTurn',
          },
        },
      },
    ],
  }) as unknown as Ability;

const mk = (attacker: { card: string; don?: number }) => {
  const g = game(
    { leader: PLAIN_PURPLE, characters: [V.c1] },
    { leader: PLAIN_BLUE, characters: [attacker] },
  );
  g.state = withAbilities(g.state, V.c1, [copy()]);
  g.act({ type: 'endTurn' });
  return g;
};
type G = ReturnType<typeof mk>;
const mine = (g: G) => g.power(g.find('p1', 'characters', V.c1));

describe("G3 the attacking card's power as a number", () => {
  it("validates in an [On Your Opponent's Attack]; refused in a [When Attacking] or [On Play]", () => {
    expectValid([copy()]);
    expect(errorsOf(copy('whenAttacking'))).not.toEqual([]);
    expect(errorsOf(copy('onPlay'))).not.toEqual([]);
  });

  it("reads the attacker's current power, DON!! included: 7000 base + 2000 makes 9000", () => {
    const g = mk({ card: V.c5 });
    const c5 = g.find('p2', 'characters', V.c5);
    g.act({ type: 'giveDon', target: c5 });
    g.act({ type: 'giveDon', target: c5 });
    g.act({ type: 'attack', attacker: g.find('p2', 'characters', V.c5), target: g.leader('p1') });
    expect(mine(g)).toBe(9000);
  });

  it('a base power, not a buff: the value lasts the turn after the battle', () => {
    const g = mk({ card: V.c2 });
    g.act({ type: 'attack', attacker: g.find('p2', 'characters', V.c2), target: g.leader('p1') });
    expect(mine(g)).toBe(4000);
    g.act({ type: 'block', blocker: null });
    g.act({ type: 'endCounter' });
    while (g.decider === 'p1' && g.legal().some((a) => a.type === 'trigger'))
      g.act({ type: 'trigger', activate: false });
    expect(mine(g)).toBe(4000);
    g.act({ type: 'endTurn' });
    expect(mine(g)).toBe(3000);
  });
});
