/**
 * P-rest wave, G1: a restriction on a player, "your opponent cannot activate [Blocker] during this
 * turn" (P-097 Shanks). It bars the player, not the Characters on the field when it resolved: a
 * [Blocker] they play later in the turn (here by a [Trigger]) cannot block either. A modifier on that
 * player's Leader, read wherever a block is checked. Planted on vanilla cards; each test but the
 * controls fails with the gap reverted.
 */
import { describe, expect, it } from 'vitest';
import { withAbilities, withKeywords, type Ability } from '../../../src/testing.ts';
import {
  BLUE,
  dec,
  endCounter,
  game,
  passBlock,
  PLAIN_BLUE,
  PLAIN_PURPLE,
  PURPLE,
  times,
  V,
} from '../helpers.ts';
import { errorsOf, expectValid, run } from '../m6b-w1/probe.ts';

const probe = {
  id: 'a',
  kind: 'activate',
  when: 'activateMain',
  effect: [
    {
      do: {
        restrict: { target: 'opponent', what: 'cannotActivateBlocker', duration: 'thisTurn' },
      },
    },
  ],
} as unknown as Ability;
/** p2's Life cards: a cost-1 [Blocker] whose [Trigger] plays it. */
const TRIG = V.c1;
const trigger = {
  id: 'trig',
  kind: 'trigger',
  effect: [{ do: { play: { what: { from: 'self', owner: 'you' } } } }],
} as unknown as Ability;

const mk = () => {
  const g = game(
    { leader: PLAIN_PURPLE, characters: [BLUE, V.c5, V.c6] },
    { leader: PLAIN_BLUE, characters: [PURPLE], life: times(3, TRIG) },
  );
  g.state = withAbilities(g.state, BLUE, [probe]);
  g.state = withAbilities(g.state, TRIG, [trigger]);
  g.state = withKeywords(withKeywords(g.state, PURPLE, ['Blocker']), TRIG, ['Blocker']);
  return g;
};
type G = ReturnType<typeof mk>;
const attack = (g: G, who: string) =>
  g.act({ type: 'attack', attacker: g.find('p1', 'characters', who), target: g.leader('p2') });
const blockers = (g: G) =>
  g.legal().flatMap((a) => (a.type === 'block' && a.blocker !== null ? [a.blocker] : []));

describe('G1 "your opponent cannot activate [Blocker] during this turn"', () => {
  it('validates on a player; a permanent cannot restrict a player', () => {
    expectValid([probe]);
    expect(
      errorsOf({
        id: 'p',
        kind: 'permanent',
        apply: [{ restrict: { target: 'opponent', what: 'cannotActivateBlocker' } }],
      }),
    ).not.toEqual([]);
  });

  it('before it resolves, the [Blocker] may block (control)', () => {
    const g = mk();
    attack(g, V.c5);
    expect(blockers(g)).toEqual([g.find('p2', 'characters', PURPLE)]);
  });

  it('after it: no block on the first attack nor on a later one the same turn', () => {
    const g = mk();
    run(g);
    expect(dec(g)).toMatchObject({ kind: 'main', player: 'p1' });
    attack(g, V.c5);
    expect(dec(g)).toMatchObject({ kind: 'block', player: 'p2' });
    expect(blockers(g)).toEqual([]);
    expect(() => g.act({ type: 'block', blocker: g.find('p2', 'characters', PURPLE) })).toThrow();
    passBlock(g);
    endCounter(g);
    g.act({ type: 'trigger', activate: false });
    attack(g, V.c6);
    expect(blockers(g)).toEqual([]);
  });

  it('a [Blocker] played after it resolves (by a [Trigger]) cannot block either', () => {
    const g = mk();
    run(g);
    attack(g, V.c5);
    passBlock(g);
    endCounter(g);
    g.act({ type: 'trigger', activate: true });
    const played = g.find('p2', 'characters', TRIG);
    expect(g.card(played).keywords).toContain('Blocker');
    attack(g, V.c6);
    expect(dec(g)).toMatchObject({ kind: 'block', player: 'p2' });
    expect(blockers(g)).toEqual([]);
  });

  it('it ends with the turn', () => {
    const g = mk();
    run(g);
    g.act({ type: 'endTurn' });
    expect(dec(g)).toMatchObject({ kind: 'main', player: 'p2' });
    g.act({ type: 'endTurn' });
    expect(dec(g)).toMatchObject({ kind: 'main', player: 'p1' });
    attack(g, V.c5);
    expect(blockers(g)).toEqual([g.find('p2', 'characters', PURPLE)]);
  });

  it('review m6b-P-rest R3: "during this battle" used outside a battle does nothing; the next battle may be blocked', () => {
    const outside = {
      ...probe,
      effect: [
        {
          do: {
            restrict: { target: 'opponent', what: 'cannotActivateBlocker', duration: 'battle' },
          },
        },
      ],
    } as unknown as Ability;
    const g = mk();
    g.state = withAbilities(g.state, BLUE, [outside]);
    g.act({ type: 'activate', card: g.find('p1', 'characters', BLUE), ability: 'a' });
    attack(g, V.c5);
    expect(dec(g)).toMatchObject({ kind: 'block', player: 'p2' });
    expect(blockers(g)).toEqual([g.find('p2', 'characters', PURPLE)]);
  });
});
