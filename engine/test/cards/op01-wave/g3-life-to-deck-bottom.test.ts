/**
 * OP-01 wave, G3: "place up to 1 card from your opponent's Life area at the bottom of the owner's
 * deck" (OP01-063 Arlong). A `move` from `lifeTop` to `{ zone: 'deck', position: 'bottom' }`: the
 * top Life card (audit R19) goes face-down to the bottom of its owner's deck, not revealed. It is
 * not damage: no [Trigger] is offered, but a `lifeRemoved` watcher fires. "Up to" is asked.
 * Planted on vanilla cards; the move tests fail with the gap reverted.
 */
import { describe, expect, it } from 'vitest';
import { projectEvents } from '@optcg/engine';
import { withAbilities, type Ability } from '../../../src/testing.ts';
import {
  accept,
  BLUE,
  dec,
  decline,
  game,
  hand,
  PLAIN_BLUE,
  PLAIN_PURPLE,
  PURPLE,
  V,
} from '../helpers.ts';
import { errorsOf, expectValid, run } from '../m6b-w1/probe.ts';

const EVENT = 'OP03-056'; // Sanji's Pilaf: an Event with a [Trigger]

const probe = (to: object = { zone: 'deck', position: 'bottom' }, what: object = {}) =>
  ({
    id: 'a',
    kind: 'activate',
    when: 'activateMain',
    effect: [
      {
        do: {
          move: { what: { from: 'lifeTop', owner: 'opponent', pick: { upTo: 1 }, ...what }, to },
        },
      },
    ],
  }) as unknown as Ability;

/** p2's watcher: when a card leaves p2's Life, p2 draws 1. */
const watcher = {
  id: 'w',
  kind: 'auto',
  when: [{ event: 'lifeRemoved', owner: 'you' }],
  effect: [{ do: { draw: 1 } }],
} as unknown as Ability;

const mk = (life: string[] = [EVENT, PURPLE, PURPLE, PURPLE]) => {
  const g = game(
    { leader: PLAIN_BLUE, characters: [BLUE], costArea: { active: 2, rested: 0 } },
    { leader: PLAIN_PURPLE, life, characters: [V.c3], deck: [V.c1, V.c1, V.c1] },
  );
  g.state = withAbilities(g.state, BLUE, [probe()]);
  g.state = withAbilities(g.state, V.c3, [watcher]);
  return g;
};

describe("G3 the opponent's top Life card to the bottom of the owner's deck", () => {
  it('validates the deck bottom; refuses the deck top, a position elsewhere, or both players', () => {
    expectValid([probe()]);
    expect(errorsOf(probe({ zone: 'deck', position: 'top' }))).not.toEqual([]);
    expect(errorsOf(probe({ zone: 'hand', position: 'bottom' }))).not.toEqual([]);
    expect(errorsOf(probe(undefined, { owner: 'any', pick: { exactly: 1 } }))).not.toEqual([]);
  });

  it('the top Life card goes face-down to the deck bottom: Life 4 to 3, no [Trigger], not revealed; the watcher fires once', () => {
    const g = mk();
    const before = g.events.length;
    const h0 = hand(g, 'p2').length;
    run(g);
    accept(g);
    expect(g.zone('p2', 'life')).toHaveLength(3);
    const deck = g.zone('p2', 'deck');
    // The watcher drew the top card: the moved card is at the bottom.
    expect(deck.map((c) => c.card)).toEqual([V.c1, V.c1, EVENT]);
    expect(deck[2]!.faceUp).toBeFalsy();
    const evs = g.events.slice(before);
    expect(evs.some((e) => e.type === 'TriggerRevealed' || e.type === 'CardRevealed')).toBe(false);
    // Neither player is told the card: p1 never saw it, and p2 did not see its own face-down Life.
    for (const p of ['p1', 'p2'] as const) {
      const mv = projectEvents(evs, p).find((e) => e.type === 'CardMoved' && e.from === 'life');
      expect(mv).toBeDefined();
      expect(mv!.card).toBeUndefined();
    }
    expect(hand(g, 'p2')).toHaveLength(h0 + 1); // lifeRemoved, once
    expect(dec(g)).toMatchObject({ kind: 'main', player: 'p1' });
  });

  it('"up to": it may be declined', () => {
    const g = mk();
    run(g);
    decline(g);
    expect(g.zone('p2', 'life')).toHaveLength(4);
    expect(g.zone('p2', 'deck')).toHaveLength(3);
  });

  it('with no Life cards nothing is asked and nothing moves', () => {
    const g = mk([]);
    run(g);
    expect(dec(g)).toMatchObject({ kind: 'main', player: 'p1' });
    expect(g.zone('p2', 'deck')).toHaveLength(3);
  });
});
