/**
 * OP-05 wave, G3: a watcher "when you draw a card outside of your Draw Phase" (OP05-053 Mozambia).
 * `draw()` raises one event per draw instruction; the Draw Phase's rule draw is left out with
 * `outsideDrawPhase`. Planted on vanilla cards; each test but the controls fails with the gap
 * reverted.
 */
import { describe, expect, it } from 'vitest';
import { withAbilities, type Ability } from '../../../src/testing.ts';
import { game, PLAIN_BLUE, PLAIN_PURPLE, V } from '../helpers.ts';
import { errorsOf, expectValid } from '../m6b-w1/probe.ts';

const watcher = (outside = true) =>
  ({
    id: 'w',
    kind: 'auto',
    when: [{ event: 'drawn', owner: 'you', ...(outside ? { outsideDrawPhase: true } : {}) }],
    effect: [
      {
        do: {
          power: { target: { from: 'self', owner: 'you' }, amount: 1000, duration: 'thisTurn' },
        },
      },
    ],
  }) as unknown as Ability;
const drawer = (n: number, player?: 'opponent') =>
  ({
    id: 'd',
    kind: 'activate',
    when: 'activateMain',
    effect: [{ do: { draw: n, ...(player ? { player } : {}) } }],
  }) as unknown as Ability;

const mk = (ab: Ability = watcher()) => {
  const g = game({ leader: PLAIN_PURPLE, characters: [V.c1] }, { leader: PLAIN_BLUE });
  g.state = withAbilities(g.state, V.c1, [ab]);
  g.state = withAbilities(g.state, PLAIN_PURPLE, [drawer(2)]);
  g.state = withAbilities(g.state, PLAIN_BLUE, [drawer(1, 'opponent')]);
  return g;
};
type G = ReturnType<typeof mk>;
const pw = (g: G) => g.power(g.find('p1', 'characters', V.c1));
const drawMine = (g: G) => g.act({ type: 'activate', card: g.leader('p1'), ability: 'd' });

describe('G3 a watcher "when you draw a card"', () => {
  it('validates; refuses a bad outsideDrawPhase', () => {
    expectValid([watcher()]);
    expect(
      errorsOf({ ...watcher(), when: [{ event: 'drawn', owner: 'you', outsideDrawPhase: false }] }),
    ).not.toEqual([]);
  });

  it('an effect that draws 2 is one event', () => {
    const g = mk();
    drawMine(g);
    expect(pw(g)).toBe(4000);
  });

  it("the Draw Phase's rule draw does not count with outsideDrawPhase", () => {
    const g = mk();
    g.act({ type: 'endTurn' });
    g.act({ type: 'endTurn' });
    expect(pw(g)).toBe(3000);
  });

  it('without outsideDrawPhase the Draw Phase draw counts', () => {
    const g = mk(watcher(false));
    g.act({ type: 'endTurn' });
    g.act({ type: 'endTurn' });
    expect(pw(g)).toBe(4000);
  });

  it("an opponent's effect that makes you draw counts, on their turn", () => {
    const g = mk();
    g.act({ type: 'endTurn' });
    g.act({ type: 'activate', card: g.leader('p2'), ability: 'd' });
    expect(pw(g)).toBe(4000);
  });

  it("the opponent's own draw does not (control)", () => {
    const g = mk();
    g.state = withAbilities(g.state, PLAIN_BLUE, [drawer(1)]);
    g.act({ type: 'endTurn' });
    g.act({ type: 'activate', card: g.leader('p2'), ability: 'd' });
    expect(pw(g)).toBe(3000);
  });
});
