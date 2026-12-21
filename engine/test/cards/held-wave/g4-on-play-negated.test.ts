/**
 * Held wave, G4: "Your [On Play] effects are negated" / "your opponent's [On Play] effects are
 * negated until the end of your opponent's next turn" (OP09-081 Marshall.D.Teach). A restriction
 * `onPlayNegated` on a player, as a permanent (read live, `onPlayNegated` in eval.ts) or a timed
 * modifier on that player's Leader. Read where an [On Play] activates (`runPlay` `place`) and by
 * "activate this card's [On Play]" (QA-OP09 Q19). Planted on a plain Leader and vanilla Characters;
 * each test but the controls fails with the gap reverted.
 */
import { describe, expect, it } from 'vitest';
import { queries } from '@optcg/engine';
import { applyOp, withAbilities, type Ability } from '../../../src/testing.ts';
import {
  endCounter,
  game,
  hand,
  passBlock,
  PLAIN_BLUE,
  PLAIN_PURPLE,
  play,
  times,
  V,
} from '../helpers.ts';
import { errorsOf, expectValid } from '../m6b-w1/probe.ts';

const permanent = (target: unknown = 'you') =>
  ({
    id: 'p',
    kind: 'permanent',
    apply: [{ restrict: { target, what: 'onPlayNegated' } }],
  }) as unknown as Ability;
const timed = (target: unknown = 'opponent') =>
  ({
    id: 'a',
    kind: 'activate',
    when: 'activateMain',
    effect: [
      {
        do: {
          restrict: { target, what: 'onPlayNegated', duration: 'untilEndOfOpponentsNextTurn' },
        },
      },
    ],
  }) as unknown as Ability;
/** The probe Character: [On Play] draw 1, [When Attacking] draw 1, [Trigger] activate [On Play]. */
const PROBE = V.c1;
const probe = [
  { id: 'on-play', kind: 'auto', when: ['onPlay'], effect: [{ do: { draw: 1 } }] },
  { id: 'attack', kind: 'auto', when: ['whenAttacking'], effect: [{ do: { draw: 1 } }] },
  {
    id: 'trigger',
    kind: 'trigger',
    effect: [{ do: { activate: { ability: 'onPlay', of: 'self' } } }],
  },
] as unknown as Ability[];

type G = ReturnType<typeof game>;
const mk = (leaderAbilities: Ability[], extra: Parameters<typeof game>[2] = {}): G => {
  const g = game(
    {
      leader: PLAIN_PURPLE,
      hand: [PROBE],
      costArea: { active: 5, rested: 0 },
      life: times(3, PROBE),
    },
    { leader: PLAIN_BLUE, hand: [PROBE, PROBE], costArea: { active: 5, rested: 0 } },
    extra,
  );
  g.state = withAbilities(g.state, PROBE, probe);
  g.state = withAbilities(g.state, PLAIN_PURPLE, leaderAbilities);
  return g;
};
/** `p` plays the probe from hand; did its [On Play] draw? */
const playDraws = (g: G, p: 'p1' | 'p2'): boolean => {
  const n = hand(g, p).length;
  play(g, PROBE);
  return hand(g, p).length === n; // the played card left the hand; a draw put one back
};

describe('G4 "your [On Play] effects are negated"', () => {
  it('validates both forms; refuses a card target', () => {
    expectValid([permanent(), timed()]);
    expectValid([permanent('opponent'), timed('you')]);
    expect(errorsOf(permanent({ from: 'self', owner: 'you' }))).not.toEqual([]);
    expect(errorsOf(timed({ from: 'self', owner: 'you' }))).not.toEqual([]);
  });

  it('no restriction: the [On Play] draws (control)', () => {
    const g = mk([]);
    expect(playDraws(g, 'p1')).toBe(true);
  });

  it("the permanent: its player's [On Play] does not activate", () => {
    const g = mk([permanent()]);
    expect(playDraws(g, 'p1')).toBe(false);
  });

  it("the permanent on 'opponent' negates the other player's and not its own", () => {
    const g = mk([permanent('opponent')], { turn: 4, activePlayer: 'p2' });
    expect(playDraws(g, 'p2')).toBe(false);
    const h = mk([permanent('opponent')]);
    expect(playDraws(h, 'p1')).toBe(true);
  });

  it('QA-OP09 Q22: [When Attacking] still activates', () => {
    const g = mk([permanent()]);
    play(g, PROBE);
    const n = hand(g, 'p1').length;
    g.state = applyOp(g.state, {
      op: 'modifier',
      mod: {
        kind: 'grant',
        keyword: 'Rush',
        target: g.find('p1', 'characters', PROBE),
        duration: { kind: 'thisTurn', turn: 3 },
        controller: 'p1',
      },
    }).state;
    g.act({ type: 'attack', attacker: g.find('p1', 'characters', PROBE), target: g.leader('p2') });
    expect(hand(g, 'p1').length).toBe(n + 1);
  });

  it('a negated source stops the permanent', () => {
    const g = mk([permanent()]);
    g.state = applyOp(g.state, {
      op: 'modifier',
      mod: {
        kind: 'negate',
        target: g.leader('p1'),
        duration: { kind: 'thisTurn', turn: 3 },
        controller: 'p2',
      },
    }).state;
    expect(playDraws(g, 'p1')).toBe(true);
  });

  it("the timed form: the opponent's [On Play] negated through their next turn, then back", () => {
    const g = mk([timed()]);
    g.act({ type: 'activate', card: g.leader('p1'), ability: 'a' });
    g.act({ type: 'endTurn' });
    expect(queries.decision(g.state)).toMatchObject({ kind: 'main', player: 'p2' });
    expect(playDraws(g, 'p2')).toBe(false);
    g.act({ type: 'endTurn' });
    g.act({ type: 'endTurn' }); // p1's turn 5 ends; p2's turn 6
    expect(queries.decision(g.state)).toMatchObject({ kind: 'main', player: 'p2' });
    expect(playDraws(g, 'p2')).toBe(true);
  });

  it('QA-OP09 Q19: a [Trigger] "activate this card\'s [On Play]" does nothing', () => {
    for (const negated of [false, true]) {
      const g = mk(negated ? [permanent()] : [], { turn: 4, activePlayer: 'p2' });
      g.act({ type: 'attack', attacker: g.leader('p2'), target: g.leader('p1') });
      passBlock(g);
      endCounter(g);
      expect(queries.decision(g.state)).toMatchObject({ kind: 'trigger', player: 'p1' });
      const n = hand(g, 'p1').length;
      g.act({ type: 'trigger', activate: true });
      expect(hand(g, 'p1').length).toBe(negated ? n : n + 1);
      expect(g.zone('p1', 'trash').map((c) => c.card)).toContain(PROBE);
    }
  });
});
