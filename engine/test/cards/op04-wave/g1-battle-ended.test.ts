/**
 * OP-04 wave, G1: "At the end of a battle in which this Character battles your opponent's Character
 * with a cost of 5 or less, place the opponent's Character you battled with at the bottom of the
 * owner's deck" (OP04-047 Ice Oni). `battleEnded` fires at the end of the battle for the attacker
 * or the target when the other card is an opponent's Character still on the field matching
 * `battledWith`; that card is the event's subject. Planted on vanilla cards; each test but the
 * controls fails with the gap reverted.
 */
import { describe, expect, it } from 'vitest';
import { withAbilities, type Ability } from '../../../src/testing.ts';
import { dec, game, PLAIN_BLUE, PLAIN_PURPLE, trash, V } from '../helpers.ts';
import { errorsOf, expectValid } from '../m6b-w1/probe.ts';

const watcher = (lte = 5) =>
  ({
    id: 'w',
    kind: 'auto',
    when: [{ event: 'battleEnded', battledWith: { cost: { lte } } }],
    effect: [
      {
        do: {
          move: {
            what: { from: 'characters', owner: 'opponent', lki: 'subject' },
            to: { zone: 'deck', position: 'bottom' },
          },
        },
      },
    ],
  }) as unknown as Ability;

type G = ReturnType<typeof game>;
const attack = (g: G, attacker: string, p2card: string | null) => {
  g.act({
    type: 'attack',
    attacker: g.find('p1', 'characters', attacker),
    target: p2card ? g.find('p2', 'characters', p2card) : g.leader('p2'),
  });
  g.act({ type: 'block', blocker: null });
  g.act({ type: 'endCounter' });
  while (dec(g)?.kind === 'trigger') g.act({ type: 'trigger', activate: false });
};
const mk = (mine: string, theirs: string) => {
  const g = game(
    { leader: PLAIN_PURPLE, characters: [mine] },
    { leader: PLAIN_BLUE, characters: [{ card: theirs, rested: true }] },
  );
  g.state = withAbilities(g.state, mine, [watcher()]);
  return g;
};
const bottom = (g: G) => g.zone('p2', 'deck').at(-1)?.card;

describe('G1 "at the end of a battle in which this Character battles your opponent\'s Character"', () => {
  it('validates; refuses one without battledWith, and lki subject on another timing', () => {
    expectValid([watcher()]);
    expect(errorsOf({ ...watcher(), when: [{ event: 'battleEnded' }] })).not.toEqual([]);
    expect(errorsOf({ ...watcher(), when: ['onPlay'] })).not.toEqual([]);
  });

  it('the attacker loses to a cost-5 Character: that Character goes to the bottom of its deck', () => {
    const g = mk(V.c1, V.c5);
    attack(g, V.c1, V.c5);
    expect(g.zone('p2', 'characters')).toEqual([]);
    expect(bottom(g)).toBe(V.c5);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([V.c1]);
    expect(dec(g)).toMatchObject({ kind: 'main', player: 'p1' });
  });

  it('a cost-6 Character does not match (control)', () => {
    const g = mk(V.c1, V.c6);
    attack(g, V.c1, V.c6);
    expect(g.zone('p2', 'characters').map((c) => c.card)).toEqual([V.c6]);
  });

  it("a Character K.O.'d in the battle stays in the trash (QA-OP04 Q34)", () => {
    const g = mk(V.c7, V.c5);
    attack(g, V.c7, V.c5);
    expect(trash(g, 'p2')).toEqual([V.c5]);
    expect(bottom(g)).not.toBe(V.c5);
  });

  it('an attack on the Leader names no Character (control)', () => {
    const g = mk(V.c1, V.c5);
    const deck = g.zone('p2', 'deck').length;
    attack(g, V.c1, null);
    expect(g.zone('p2', 'deck')).toHaveLength(deck);
    expect(g.zone('p2', 'characters').map((c) => c.card)).toEqual([V.c5]);
  });

  it('the watcher as the attack target: the attacking Character goes to the bottom', () => {
    const g = game(
      { leader: PLAIN_PURPLE, characters: [{ card: V.c7, rested: true }] },
      { leader: PLAIN_BLUE, characters: [V.c5] },
    );
    g.state = withAbilities(g.state, V.c7, [watcher()]);
    g.act({ type: 'endTurn' });
    g.act({
      type: 'attack',
      attacker: g.find('p2', 'characters', V.c5),
      target: g.find('p1', 'characters', V.c7),
    });
    g.act({ type: 'block', blocker: null });
    g.act({ type: 'endCounter' });
    expect(g.zone('p2', 'characters')).toEqual([]);
    expect(bottom(g)).toBe(V.c5);
  });
});
