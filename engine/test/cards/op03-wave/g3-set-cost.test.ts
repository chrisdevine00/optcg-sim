/**
 * OP-03 wave, G3: "Set the cost of ... to 0 during this turn" (OP03-091 Helmeppo). `setCost` adds a
 * base-stage cost modifier: every `cost` change still applies over it and the result floors at 0
 * (QA-OP03 Q37, audit R21). Planted on vanilla cards; each test but the control fails with the gap
 * reverted.
 */
import { describe, expect, it } from 'vitest';
import { applyOp, withAbilities, type Ability } from '../../../src/testing.ts';
import { game, PLAIN_BLUE, PLAIN_PURPLE, pick, V } from '../helpers.ts';
import { errorsOf, main, run } from '../m6b-w1/probe.ts';

const setCost = (value = 0) =>
  main([
    {
      do: {
        setCost: {
          target: { from: 'characters', owner: 'opponent', pick: { upTo: 1 } },
          value,
          duration: 'thisTurn',
        },
      },
    },
  ]);

/** A permanent "give all of your opponent's Characters −5 cost" (OP02-121 Kuzan's shape). */
const minus5 = {
  id: 'p',
  kind: 'permanent',
  apply: [{ cost: { target: { from: 'characters', owner: 'opponent' }, amount: -5 } }],
} as unknown as Ability;

const mk = (theirs: string) => {
  const g = game(
    { leader: PLAIN_PURPLE, characters: ['OP02-060', V.c3] },
    { leader: PLAIN_BLUE, characters: [theirs] },
  );
  g.state = withAbilities(g.state, 'OP02-060', [setCost()]);
  return g;
};
const cost = (g: ReturnType<typeof mk>, card: string) =>
  g.zone('p2', 'characters').find((c) => c.card === card)!.cost;

describe('G3 "set the cost of ... to 0"', () => {
  it('validates; refuses a target off the field and a missing duration', () => {
    expect(errorsOf(setCost())).toEqual([]);
    expect(
      errorsOf({
        id: 'a',
        kind: 'activate',
        when: 'activateMain',
        effect: [{ do: { setCost: { target: { from: 'hand', owner: 'you' }, value: 0 } } }],
      }),
    ).not.toEqual([]);
  });

  it('a cost-4 Character is 0 this turn, and 4 again the next', () => {
    const g = mk(V.c4);
    run(g);
    pick(g, [g.find('p2', 'characters', V.c4)]);
    expect(cost(g, V.c4)).toBe(0);
    g.act({ type: 'endTurn' });
    expect(cost(g, V.c4)).toBe(4);
  });

  it('QA-OP03 Q37: base cost 6 under −5 is 1, set to 0; the −5 source leaves: still 0', () => {
    const g = mk(V.c6);
    g.state = withAbilities(g.state, V.c3, [minus5]);
    expect(cost(g, V.c6)).toBe(1);
    run(g);
    pick(g, [g.find('p2', 'characters', V.c6)]);
    expect(cost(g, V.c6)).toBe(0);
    g.state = applyOp(g.state, {
      op: 'bounce',
      card: g.find('p1', 'characters', V.c3),
      by: 'p1',
    }).state;
    expect(cost(g, V.c6)).toBe(0);
  });

  it('R21: a +2 given after the set applies over it (2)', () => {
    const g = mk(V.c6);
    run(g);
    pick(g, [g.find('p2', 'characters', V.c6)]);
    g.state = applyOp(g.state, {
      op: 'modifier',
      mod: {
        kind: 'cost',
        target: g.find('p2', 'characters', V.c6),
        amount: 2,
        duration: { kind: 'thisTurn', turn: 3 },
        controller: 'p1',
      },
    }).state;
    expect(cost(g, V.c6)).toBe(2);
  });

  it('a set to 3 reads 3 (control on the value)', () => {
    const g = mk(V.c6);
    g.state = withAbilities(g.state, 'OP02-060', [setCost(3)]);
    run(g);
    pick(g, [g.find('p2', 'characters', V.c6)]);
    expect(cost(g, V.c6)).toBe(3);
  });
});
