/**
 * OP-06 wave, G3: a restriction on a player, "you cannot attack a Leader during this turn"
 * (OP06-026 Koushirou). QA-OP06 Q12: no Leader or Character of that player may attack the
 * opponent's Leader that turn, so it is a modifier on the player's Leader read for every attacker,
 * a Character played afterwards included, not a modifier on the cards there when it resolved.
 * Planted on vanilla cards; each test but the controls fails with the gap reverted.
 */
import { describe, expect, it } from 'vitest';
import { withAbilities, type Ability } from '../../../src/testing.ts';
import { BLUE, dec, game, PLAIN_BLUE, PLAIN_PURPLE, payDon, play, V } from '../helpers.ts';
import { canHit } from '../helpers-w4sb.ts';
import { errorsOf, expectValid, run } from '../m6b-w1/probe.ts';

/** A cost-3 vanilla, given [Rush] by a planted permanent so it can attack the turn it is played. */
const RUSH = V.c3;
const rush = {
  id: 'r',
  kind: 'permanent',
  apply: [{ grant: { target: { from: 'self', owner: 'you' }, keyword: 'Rush' } }],
} as unknown as Ability;
const probe = {
  id: 'a',
  kind: 'activate',
  when: 'activateMain',
  effect: [
    {
      do: {
        restrict: {
          target: 'you',
          what: { cannotAttackTarget: { category: ['Leader'] } },
          duration: 'thisTurn',
        },
      },
    },
  ],
} as unknown as Ability;

const mk = () => {
  const g = game(
    {
      leader: PLAIN_PURPLE,
      characters: [BLUE],
      hand: [RUSH],
      costArea: { active: 5, rested: 0 },
    },
    { leader: PLAIN_BLUE, characters: [{ card: V.c1, rested: true }] },
  );
  g.state = withAbilities(g.state, BLUE, [probe]);
  g.state = withAbilities(g.state, RUSH, [rush]);
  return g;
};
type G = ReturnType<typeof mk>;
const me = (g: G) => g.find('p1', 'characters', BLUE);
const rival = (g: G) => g.find('p2', 'characters', V.c1);

describe('G3 "you cannot attack a Leader during this turn"', () => {
  it('validates on a player; a permanent cannot restrict a player', () => {
    expectValid([probe]);
    expect(
      errorsOf({
        id: 'p',
        kind: 'permanent',
        apply: [
          { restrict: { target: 'you', what: { cannotAttackTarget: { category: ['Leader'] } } } },
        ],
      }),
    ).not.toEqual([]);
  });

  it('before it resolves, the Leader and the Character may attack the Leader (control)', () => {
    const g = mk();
    expect(canHit(g, g.leader('p1'), g.leader('p2'))).toBe(true);
    expect(canHit(g, me(g), g.leader('p2'))).toBe(true);
  });

  it('after it: neither the Leader nor the Character may attack the Leader; a rested Character still may be', () => {
    const g = mk();
    run(g);
    expect(dec(g)).toMatchObject({ kind: 'main', player: 'p1' });
    expect(canHit(g, g.leader('p1'), g.leader('p2'))).toBe(false);
    expect(canHit(g, me(g), g.leader('p2'))).toBe(false);
    expect(canHit(g, me(g), rival(g))).toBe(true);
    expect(canHit(g, g.leader('p1'), rival(g))).toBe(true);
  });

  it('a Character played afterwards is covered too (QA-OP06 Q12)', () => {
    const g = mk();
    run(g);
    play(g, RUSH);
    payDon(g);
    const rush = g.find('p1', 'characters', RUSH);
    expect(canHit(g, rush, g.leader('p2'))).toBe(false);
    expect(canHit(g, rush, rival(g))).toBe(true);
  });

  it('it ends with the turn', () => {
    const g = mk();
    run(g);
    g.act({ type: 'endTurn' });
    expect(dec(g)).toMatchObject({ kind: 'main', player: 'p2' });
    g.act({ type: 'endTurn' });
    expect(dec(g)).toMatchObject({ kind: 'main', player: 'p1' });
    expect(canHit(g, me(g), g.leader('p2'))).toBe(true);
  });
});
