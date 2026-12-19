/**
 * OP-06 wave, G2: cards from a hand or trash into their owner's deck, which is then shuffled
 * (OP06-047 Charlotte Pudding: "Your opponent returns all cards in their hand to their deck and
 * shuffles their deck. Then, your opponent draws 5 cards."; the cost form is OP05-080's "return 20
 * cards from your trash to your deck and shuffle"). Hidden information (ADR 0005): the hand cards
 * are not revealed, no order is asked, and the shuffle ends what anyone knew.
 * Planted on vanilla cards; each test fails with the gap reverted.
 */
import { describe, expect, it } from 'vitest';
import { projectEvents } from '@optcg/engine';
import { internals, withAbilities, type Ability } from '../../../src/testing.ts';
import { BLUE, dec, game, PLAIN_BLUE, PLAIN_PURPLE, PURPLE, V } from '../helpers.ts';
import { errorsOf, expectValid } from '../m6b-w1/probe.ts';

const SHUFFLE_IN = {
  do: {
    move: { what: { from: 'hand', owner: 'opponent' }, to: { zone: 'deck', position: 'shuffle' } },
  },
};
/** "[Activate: Main] Your opponent returns all cards in their hand to their deck and shuffles their deck. Then, your opponent draws 5 cards." */
const probe = {
  id: 'a',
  kind: 'activate',
  when: 'activateMain',
  effect: [SHUFFLE_IN, { do: { draw: 5, player: 'opponent' } }],
} as unknown as Ability;

const mk = (p2Hand: string[] = [PURPLE, V.c2], seed?: number, ab: Ability = probe) => {
  const g = game(
    { leader: PLAIN_BLUE, characters: [BLUE], costArea: { active: 2, rested: 0 } },
    {
      leader: PLAIN_PURPLE,
      hand: p2Hand,
      deck: Array.from({ length: 10 }, () => V.c3),
    },
    seed === undefined ? {} : { seed },
  );
  g.state = withAbilities(g.state, BLUE, [ab]);
  return g;
};
type G = ReturnType<typeof mk>;
const run = (g: G) =>
  g.act({ type: 'activate', card: g.find('p1', 'characters', BLUE), ability: 'a' });
const cards = (g: G, p: 'p1' | 'p2', z: 'hand' | 'deck' | 'trash') =>
  g.zone(p, z).map((c) => c.card);

describe('G2 shuffled into a deck', () => {
  it('validates; refuses "shuffle" from the field or into a zone other than a deck', () => {
    expectValid([probe]);
    const bad = (what: object, to: object) =>
      errorsOf({ ...probe, effect: [{ do: { move: { what, to } } }] });
    expect(
      bad(
        { from: 'characters', owner: 'opponent', pick: { upTo: 1 } },
        { zone: 'deck', position: 'shuffle' },
      ),
    ).not.toEqual([]);
    expect(
      bad({ from: 'hand', owner: 'opponent' }, { zone: 'trash', position: 'shuffle' }),
    ).not.toEqual([]);
  });

  it('the hand goes into the deck unseen, nothing is asked, the deck is shuffled, then 5 are drawn', () => {
    const g = mk();
    const before = g.events.length;
    run(g);
    expect(dec(g)).toMatchObject({ kind: 'main', player: 'p1' });
    expect(g.zone('p2', 'hand')).toHaveLength(5);
    expect(g.zone('p2', 'deck')).toHaveLength(7);
    const all = [...cards(g, 'p2', 'hand'), ...cards(g, 'p2', 'deck')].sort();
    expect(all).toEqual([PURPLE, V.c2, ...Array.from({ length: 10 }, () => V.c3)].sort());
    // p1 sees two moves into the deck that name no card, and the shuffle of p2's deck.
    const seen = projectEvents(g.events.slice(before), 'p1');
    const moved = seen.filter((e) => e.type === 'CardMoved' && e.to === 'deck');
    expect(moved).toHaveLength(2);
    expect(moved.every((e) => e.card === undefined)).toBe(true);
    expect(seen.some((e) => e.type === 'Shuffled' && e.player === 'p2')).toBe(true);
  });

  it('the deck order follows the seed: the hand cards do not just sit on top', () => {
    const order = (seed: number) => {
      const g = mk([PURPLE, V.c2], seed, {
        ...probe,
        effect: [SHUFFLE_IN],
      } as unknown as Ability);
      run(g);
      return cards(g, 'p2', 'deck');
    };
    expect(order(1)).toEqual(order(1));
    const seeds = [1, 2, 3, 4, 5, 6];
    expect(new Set(seeds.map((n) => order(n).join(','))).size).toBeGreaterThan(1);
    // Placed on top, the two would always be the first two cards.
    expect(seeds.some((n) => order(n).indexOf(PURPLE) >= 2)).toBe(true);
  });

  it('what p1 knew of the hand is forgotten (a revealed hand shuffled in)', () => {
    const g = mk([PURPLE, V.c2], undefined, {
      ...probe,
      effect: [{ do: { revealHand: 'opponent' } }, SHUFFLE_IN],
    } as unknown as Ability);
    run(g);
    expect(g.zone('p2', 'hand')).toHaveLength(0);
    expect(internals(g.state).known.p1).toHaveLength(0);
  });

  it('an empty hand: the deck is still shuffled and 5 cards drawn (audit R9)', () => {
    const g = mk([]);
    const before = g.events.length;
    run(g);
    expect(g.events.slice(before).some((e) => e.type === 'Shuffled')).toBe(true);
    expect(g.zone('p2', 'hand')).toHaveLength(5);
  });

  it('the cost form: 2 cards from your trash into your deck, shuffled (OP05-080 shape)', () => {
    const cost = {
      id: 'a',
      kind: 'activate',
      when: 'activateMain',
      cost: [
        {
          move: { from: 'trash', owner: 'you', pick: { exactly: 2 } },
          to: { zone: 'deck', position: 'shuffle' },
        },
      ],
      effect: [{ do: { draw: 1 } }],
    } as unknown as Ability;
    expectValid([cost]);
    const g = game(
      { leader: PLAIN_BLUE, characters: [BLUE], trash: [V.c1, V.c2], deck: [V.c4, V.c4] },
      { leader: PLAIN_PURPLE },
    );
    g.state = withAbilities(g.state, BLUE, [cost]);
    const before = g.events.length;
    run(g);
    expect(cards(g, 'p1', 'trash')).toEqual([]);
    expect(g.zone('p1', 'deck')).toHaveLength(3);
    expect(g.events.slice(before).some((e) => e.type === 'Shuffled')).toBe(true);
  });
});
