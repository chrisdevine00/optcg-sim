/**
 * OP-02 wave, G2: "Then, at the end of this battle, place this Character at the bottom of the
 * owner's deck" (OP02-064 Mr.2.Bon.Kurei(Bentham)). A `delayed` step `at: 'endOfThisBattle'` runs
 * at the end step of the battle in progress (CR 7-1-5-1), also when the battle ended early, and
 * never again. Planted on vanilla cards; each test but the controls fails with the gap reverted.
 */
import { describe, expect, it } from 'vitest';
import { withAbilities, type Ability } from '../../../src/testing.ts';
import { dec, game, PLAIN_BLUE, PLAIN_PURPLE, V } from '../helpers.ts';
import { errorsOf, expectValid } from '../m6b-w1/probe.ts';

const SELF_TO_BOTTOM = {
  do: {
    move: {
      what: { from: 'characters', owner: 'you', filter: { isSelf: true }, pick: { exactly: 1 } },
      to: { zone: 'deck', position: 'bottom' },
    },
  },
};
const later = { delayed: { at: 'endOfThisBattle' }, do: [SELF_TO_BOTTOM] };
const watcher = (before: object[] = [], after: object[] = []) =>
  ({
    id: 'w',
    kind: 'auto',
    when: ['whenAttacking'],
    effect: [...before, later, ...after],
  }) as unknown as Ability;

type G = ReturnType<typeof game>;
const mk = (ab: Ability = watcher()) => {
  const g = game(
    { leader: PLAIN_PURPLE, characters: [V.c3] },
    { leader: PLAIN_BLUE, characters: [{ card: V.c2, rested: true }] },
  );
  g.state = withAbilities(g.state, V.c3, [ab]);
  return g;
};
const attack = (g: G, target: 'leader' | 'character') => {
  g.act({
    type: 'attack',
    attacker: g.find('p1', 'characters', V.c3),
    target: target === 'leader' ? g.leader('p2') : g.find('p2', 'characters', V.c2),
  });
};
const finish = (g: G) => {
  while (dec(g)?.kind === 'block') g.act({ type: 'block', blocker: null });
  while (dec(g)?.kind === 'counter') g.act({ type: 'endCounter' });
  while (dec(g)?.kind === 'trigger') g.act({ type: 'trigger', activate: false });
};
/** The engine's delayed-effect queue (internal state, read for the test). */
const delayed = (g: G) => (g.state as unknown as { delayed: unknown[] }).delayed;
const bottom = (g: G, p: 'p1' | 'p2') => g.zone(p, 'deck').at(-1)?.card;

describe('G2 "at the end of this battle" as a delayed step', () => {
  it('validates in [When Attacking] and [Counter]; refuses it outside a battle', () => {
    expectValid([watcher()]);
    expect(
      errorsOf({ id: 'c', kind: 'activate', when: 'counter', effect: [later] } as unknown),
    ).toEqual([]);
    expect(errorsOf({ ...watcher(), when: ['onPlay'] })).not.toEqual([]);
    expect(
      errorsOf({ id: 'm', kind: 'activate', when: 'activateMain', effect: [later] } as unknown),
    ).not.toEqual([]);
  });

  it('the attacker goes to the bottom of its deck when the battle ends, not before', () => {
    const g = mk();
    attack(g, 'leader');
    // The battle is still on: the Character is on the field.
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([V.c3]);
    finish(g);
    expect(g.zone('p1', 'characters')).toEqual([]);
    expect(bottom(g, 'p1')).toBe(V.c3);
    expect(g.life('p2')).toBe(2); // the attack itself went through first
    expect(delayed(g)).toEqual([]);
    expect(dec(g)).toMatchObject({ kind: 'main', player: 'p1' });
  });

  it('the attack target placed at the deck bottom: the battle ends, the attacker still goes (QA-OP02 Q45)', () => {
    const g = mk(
      watcher([
        {
          do: {
            move: {
              what: { from: 'characters', owner: 'opponent', pick: { exactly: 1 } },
              to: { zone: 'deck', position: 'bottom' },
            },
          },
        },
      ]),
    );
    attack(g, 'character');
    if (dec(g)?.kind === 'choose') g.act(g.legal().find((a) => a.type === 'pick')!);
    finish(g);
    expect(bottom(g, 'p2')).toBe(V.c2);
    expect(bottom(g, 'p1')).toBe(V.c3);
    expect(g.zone('p1', 'characters')).toEqual([]);
  });

  it('a Character that left the field during the battle is a new card: nothing moves (QA-OP02 Q43)', () => {
    const g = mk(
      watcher(
        [],
        [
          {
            do: {
              move: {
                what: { from: 'characters', owner: 'you', filter: { isSelf: true } },
                to: { zone: 'hand' },
              },
            },
          },
        ],
      ),
    );
    const deck = g.zone('p1', 'deck').length;
    attack(g, 'leader');
    finish(g);
    expect(g.zone('p1', 'hand').map((c) => c.card)).toContain(V.c3);
    expect(g.zone('p1', 'deck')).toHaveLength(deck);
    expect(delayed(g)).toEqual([]);
  });

  it('runs once: the end of the turn does not run it again (control)', () => {
    const g = mk();
    attack(g, 'leader');
    finish(g);
    const deck = g.zone('p1', 'deck').length;
    g.act({ type: 'endTurn' });
    expect(g.zone('p1', 'deck')).toHaveLength(deck);
  });
});
