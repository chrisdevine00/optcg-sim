/**
 * ST-01-09 wave, G1: "When this Character battles <Strike> attribute Characters, this Character
 * gains +3000 power during this turn" (ST05-010 Zephyr). Owner's ruling (ST-05.1, 2026-12-21):
 * `battling` fires for the attacker at the [When Attacking] timing, on the declared target, and for
 * the target (the blocker after a block) at the end of the Block Step, before Counters, when the
 * other card is a Character matching `with`. Planted on vanilla cards.
 */
import { describe, expect, it } from 'vitest';
import { withAbilities, type Ability } from '../../../src/testing.ts';
import { dec, expectDecision, game, passBlock, PLAIN_BLUE, PLAIN_PURPLE, V } from '../helpers.ts';
import { errorsOf, expectValid } from '../m6b-w1/probe.ts';

const watcher = (when: unknown = { event: 'battling', with: { attribute: 'Strike' } }) =>
  ({
    id: 'w',
    kind: 'auto',
    when: [when],
    effect: [
      {
        do: {
          power: { target: { from: 'self', owner: 'you' }, amount: 3000, duration: 'thisTurn' },
        },
      },
    ],
  }) as unknown as Ability;

type G = ReturnType<typeof game>;
const STRIKE = V.c2; // Dobon, 4000, <Strike>
const SLASH = V.c3; // Solitaire, 5000, <Slash>
const STRIKE_BLOCKER = 'OP03-031'; // Pearl, 2000, <Strike>, [Blocker]
const W = V.c1; // Blugori, 3000, <Slash>: the watcher
const power = (g: G, p: 'p1' | 'p2') => g.power(g.find(p, 'characters', W));
const mine = (theirs: string[], blockers: string[] = [], leader = PLAIN_BLUE) => {
  const g = game(
    { leader: PLAIN_PURPLE, characters: [W] },
    { leader, characters: [...theirs.map((card) => ({ card, rested: true })), ...blockers] },
  );
  g.state = withAbilities(g.state, W, [watcher()]);
  return g;
};

describe('G1 "when this Character battles <Strike> attribute Characters"', () => {
  it('validates; refuses one without with, battledWith on it, and with on another event', () => {
    expectValid([watcher()]);
    expect(errorsOf(watcher({ event: 'battling' }))).not.toEqual([]);
    expect(
      errorsOf(watcher({ event: 'battling', with: {}, battledWith: { attribute: 'Strike' } })),
    ).not.toEqual([]);
    expect(
      errorsOf(watcher({ event: 'battleEnded', battledWith: {}, with: { attribute: 'Strike' } })),
    ).not.toEqual([]);
  });

  it('the attacker against a <Strike> Character: fires once, at the [When Attacking] timing', () => {
    const g = mine([STRIKE]);
    g.act({
      type: 'attack',
      attacker: g.find('p1', 'characters', W),
      target: g.find('p2', 'characters', STRIKE),
    });
    expectDecision(g, 'block', 'p2');
    expect(power(g, 'p1')).toBe(6000);
    passBlock(g);
    expectDecision(g, 'counter', 'p2');
    expect(power(g, 'p1')).toBe(6000);
    g.act({ type: 'endCounter' });
    expect(power(g, 'p1')).toBe(6000);
    expect(dec(g)).toMatchObject({ kind: 'main', player: 'p1' });
  });

  it('a <Slash> Character, and a <Strike> Leader (not a Character), do not match (controls)', () => {
    const g = mine([SLASH]);
    g.act({
      type: 'attack',
      attacker: g.find('p1', 'characters', W),
      target: g.find('p2', 'characters', SLASH),
    });
    passBlock(g);
    expect(power(g, 'p1')).toBe(3000);

    const h = mine([], [], PLAIN_PURPLE); // ST04-001, <Strike>
    h.act({ type: 'attack', attacker: h.find('p1', 'characters', W), target: h.leader('p2') });
    passBlock(h);
    expect(power(h, 'p1')).toBe(3000);
  });

  it('the attacker reads the declared target: attacking the Leader, a <Strike> blocker blocks: nothing', () => {
    const g = mine([], [STRIKE_BLOCKER]);
    g.act({ type: 'attack', attacker: g.find('p1', 'characters', W), target: g.leader('p2') });
    g.act({ type: 'block', blocker: g.find('p2', 'characters', STRIKE_BLOCKER) });
    expect(power(g, 'p1')).toBe(3000);
  });

  it('the watcher as the target, attacked twice by <Strike> Characters: fires per battle', () => {
    const g = game(
      { leader: PLAIN_PURPLE, characters: [{ card: W, rested: true }] },
      { leader: PLAIN_BLUE, characters: [STRIKE, 'ST04-012'] }, // Page One, 6000, <Strike>
      { turn: 4, activePlayer: 'p2' },
    );
    g.state = withAbilities(g.state, W, [watcher()]);
    for (const a of [STRIKE, 'ST04-012']) {
      g.act({
        type: 'attack',
        attacker: g.find('p2', 'characters', a),
        target: g.find('p1', 'characters', W),
      });
      passBlock(g);
      g.act({ type: 'endCounter' });
    }
    expect(power(g, 'p1')).toBe(9000);
  });

  it('the target side: a battle that ends before the Block Step is over does not fire', () => {
    const g = game(
      { leader: PLAIN_PURPLE, characters: [{ card: W, rested: true }] },
      { leader: PLAIN_BLUE, characters: [STRIKE] },
      { turn: 4, activePlayer: 'p2' },
    );
    g.state = withAbilities(g.state, W, [watcher()]);
    // p1's Leader returns the attacking Character to its owner's hand on the attack.
    g.state = withAbilities(g.state, PLAIN_PURPLE, [
      {
        id: 'bounce',
        kind: 'auto',
        when: ['onOpponentAttack'],
        effect: [
          {
            do: {
              move: {
                what: { from: 'characters', owner: 'opponent', pick: { exactly: 1 } },
                to: { zone: 'hand' },
              },
            },
          },
        ],
      } as unknown as Ability,
    ]);
    g.act({
      type: 'attack',
      attacker: g.find('p2', 'characters', STRIKE),
      target: g.find('p1', 'characters', W),
    });
    while (dec(g)?.kind === 'choose') g.act(g.legal().find((a) => a.type === 'pick')!);
    expect(g.zone('p2', 'characters')).toEqual([]);
    expect(dec(g)).toMatchObject({ kind: 'main', player: 'p2' });
    expect(power(g, 'p1')).toBe(3000);
  });
});
