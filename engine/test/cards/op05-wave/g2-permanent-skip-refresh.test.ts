/**
 * OP-05 wave, G2: a permanent "all Characters with a cost of 5 or less do not become active in your
 * and your opponent's Refresh Phases" (OP05-040 Birdcage, under a Leader condition). The timed form
 * (OP13-040) made a `skipRefresh` modifier; the permanent makes it from the layers while the
 * ability's conditions hold, and the Refresh Phase reads the derived view then.
 * Planted on vanilla cards; each test but the controls fails with the gap reverted.
 */
import { describe, expect, it } from 'vitest';
import { withAbilities, type Ability } from '../../../src/testing.ts';
import { don, game, PLAIN_BLUE, PLAIN_PURPLE, V } from '../helpers.ts';
import { errorsOf, expectValid } from '../m6b-w1/probe.ts';

const cage = (leaderName: string) =>
  ({
    id: 'p',
    kind: 'permanent',
    conditions: [{ leader: { name: leaderName } }],
    apply: [
      {
        skipRefresh: {
          target: { from: 'characters', owner: 'any', filter: { cost: { lte: 5 } } },
        },
      },
    ],
  }) as unknown as Ability;

const r = (card: string) => ({ card, rested: true });
const mk = (ab: Ability) => {
  const g = game(
    {
      leader: { card: PLAIN_PURPLE, rested: true },
      characters: [r(V.c5), r(V.c6)],
      costArea: { active: 0, rested: 3 },
    },
    { leader: PLAIN_BLUE, characters: [r(V.c5), r(V.c6)] },
  );
  g.state = withAbilities(g.state, PLAIN_PURPLE, [ab]);
  return g;
};
type G = ReturnType<typeof mk>;
const restedOf = (g: G, p: 'p1' | 'p2', id: string) => g.card(g.find(p, 'characters', id)).rested;

describe('G2 a permanent "do not become active in the Refresh Phase"', () => {
  it('validates; refuses a pick and a hand target', () => {
    expectValid([cage('Kaido')]);
    expect(
      errorsOf({
        ...cage('Kaido'),
        apply: [
          { skipRefresh: { target: { from: 'characters', owner: 'any', pick: { upTo: 1 } } } },
        ],
      }),
    ).not.toEqual([]);
    expect(
      errorsOf({
        ...cage('Kaido'),
        apply: [{ skipRefresh: { target: { from: 'hand', owner: 'you' } } }],
      }),
    ).not.toEqual([]);
  });

  it("the opponent's cost-5 Character stays rested in their Refresh Phase; the cost-6 one refreshes", () => {
    const g = mk(cage('Kaido'));
    g.act({ type: 'endTurn' });
    expect(restedOf(g, 'p2', V.c5)).toBe(true);
    expect(restedOf(g, 'p2', V.c6)).toBe(false);
  });

  it('your own cost-5 Character stays rested in your Refresh Phase; Leader, DON!! and the cost-6 one refresh', () => {
    const g = mk(cage('Kaido'));
    g.act({ type: 'endTurn' });
    g.act({ type: 'endTurn' });
    expect(restedOf(g, 'p1', V.c5)).toBe(true);
    expect(restedOf(g, 'p1', V.c6)).toBe(false);
    expect(g.card(g.leader('p1')).rested).toBe(false);
    expect(don(g, 'p1').rested).toBe(0);
  });

  it('with the condition false everything refreshes (control)', () => {
    const g = mk(cage('Nobody'));
    g.act({ type: 'endTurn' });
    expect(restedOf(g, 'p2', V.c5)).toBe(false);
    g.act({ type: 'endTurn' });
    expect(restedOf(g, 'p1', V.c5)).toBe(false);
  });
});
