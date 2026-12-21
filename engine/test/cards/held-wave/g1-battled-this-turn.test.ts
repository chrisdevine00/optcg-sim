/**
 * Held wave, G1: "If this Leader battles your opponent's Character during this turn" (OP12-020
 * Roronoa Zoro). `battledThisTurn` reads the per-turn history: the card reached a Damage Step with
 * an opponent's Character as the other card (QA-OP12 Q22 to Q25). Planted on a plain Leader as an
 * [Activate: Main] "if it battled: draw 1"; each test but the controls fails with the gap reverted.
 */
import { describe, expect, it } from 'vitest';
import { withAbilities, withKeywords, applyOp, type Ability } from '../../../src/testing.ts';
import {
  endCounter,
  game,
  hand,
  passBlock,
  PLAIN_BLUE,
  PLAIN_PURPLE,
  takeDamage,
  V,
} from '../helpers.ts';
import { errorsOf, expectValid } from '../m6b-w1/probe.ts';

const COND = { battledThisTurn: { with: 'opponentCharacter' } };
const probe = (cond: unknown = COND) =>
  ({
    id: 'a',
    kind: 'activate',
    when: 'activateMain',
    effect: [{ if: cond, then: [{ do: { draw: 1 } }] }],
  }) as unknown as Ability;

const BLOCKER = 'OP03-031'; // Pearl, 2000, [Blocker]
type G = ReturnType<typeof game>;

const mk = (theirs: unknown[], opts: { leaderBlocker?: boolean } = {}): G => {
  const g = game(
    { leader: PLAIN_PURPLE, costArea: { active: 5, rested: 0 } },
    { leader: PLAIN_BLUE, characters: theirs as never },
  );
  g.state = withAbilities(g.state, PLAIN_PURPLE, [probe()]);
  if (opts.leaderBlocker) g.state = withKeywords(g.state, PLAIN_BLUE, ['Blocker']);
  return g;
};
const activate = (g: G) => g.act({ type: 'activate', card: g.leader('p1'), ability: 'a' });
const drew = (g: G, before: number): boolean => hand(g, 'p1').length > before;

function attackAndFinish(g: G, target: string): void {
  g.act({ type: 'attack', attacker: g.leader('p1'), target });
  passBlock(g);
  endCounter(g);
}

describe('G1 "if this Leader battles your opponent\'s Character during this turn"', () => {
  it('validates; refuses another `with` and an extra key', () => {
    expectValid([probe()]);
    expect(errorsOf(probe({ battledThisTurn: { with: 'opponentLeader' } }))).not.toEqual([]);
    expect(errorsOf(probe({ battledThisTurn: { with: 'opponentCharacter', x: 1 } }))).not.toEqual(
      [],
    );
  });

  it('no battle yet: false (control)', () => {
    const g = mk([{ card: V.c1, rested: true }]);
    const n = hand(g, 'p1').length;
    activate(g);
    expect(drew(g, n)).toBe(false);
  });

  it('attacks a Character and K.O.s it in the Damage Step: true afterwards', () => {
    const g = mk([{ card: V.c1, rested: true }]);
    attackAndFinish(g, g.find('p2', 'characters', V.c1));
    expect(g.zone('p2', 'characters')).toHaveLength(0);
    const n = hand(g, 'p1').length;
    activate(g);
    expect(drew(g, n)).toBe(true);
  });

  it('loses the battle against a bigger Character: it still battled (true)', () => {
    const g = mk([{ card: V.c7, rested: true }]);
    attackAndFinish(g, g.find('p2', 'characters', V.c7));
    const n = hand(g, 'p1').length;
    activate(g);
    expect(drew(g, n)).toBe(true);
  });

  it('QA-OP12 Q22: attacks the Leader, a [Blocker] Character blocks: true', () => {
    const g = mk([BLOCKER]);
    g.act({ type: 'attack', attacker: g.leader('p1'), target: g.leader('p2') });
    g.act({ type: 'block', blocker: g.find('p2', 'characters', BLOCKER) });
    endCounter(g);
    const n = hand(g, 'p1').length;
    activate(g);
    expect(drew(g, n)).toBe(true);
  });

  it('QA-OP12 Q23: attacks a Character, a [Blocker] Leader blocks: false', () => {
    const g = mk([{ card: V.c1, rested: true }], { leaderBlocker: true });
    g.act({ type: 'attack', attacker: g.leader('p1'), target: g.find('p2', 'characters', V.c1) });
    g.act({ type: 'block', blocker: g.leader('p2') });
    endCounter(g);
    takeDamage(g);
    expect(g.decider).toBe('p1');
    const n = hand(g, 'p1').length;
    activate(g);
    expect(drew(g, n)).toBe(false);
  });

  it('QA-OP12 Q25: the target leaves in the Counter Step, no Damage Step: false', () => {
    const g = mk([{ card: V.c1, rested: true }]);
    const t = g.find('p2', 'characters', V.c1);
    g.act({ type: 'attack', attacker: g.leader('p1'), target: t });
    passBlock(g);
    g.state = applyOp(g.state, { op: 'bounce', card: t, by: 'p2' }).state;
    endCounter(g);
    const n = hand(g, 'p1').length;
    activate(g);
    expect(drew(g, n)).toBe(false);
  });

  it('the record is for this turn only: next own turn, false', () => {
    const g = mk([
      { card: V.c1, rested: true },
      { card: V.c1, rested: true },
    ]);
    attackAndFinish(g, g.find('p2', 'characters', V.c1));
    g.act({ type: 'endTurn' });
    g.act({ type: 'endTurn' }); // p2's turn
    expect(g.decider).toBe('p1');
    const n = hand(g, 'p1').length;
    activate(g);
    expect(drew(g, n)).toBe(false);
  });
});
