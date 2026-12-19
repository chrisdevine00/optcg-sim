/**
 * OP-01 wave, G1: "reveal up to 1 [card] from your deck and add it to your hand. Then, shuffle your
 * deck" (OP01-098 Kurozumi Orochi). A `move` from your whole `deck` to your hand with `reveal`: the
 * matches are offered to you alone (a secret pick, asked even with no match), the card taken is
 * shown to both players, and the `shuffleDeck` that follows runs whatever was taken (audit R20).
 * Planted on vanilla cards; the move tests fail with the gap reverted.
 */
import { describe, expect, it } from 'vitest';
import { projectEvents } from '@optcg/engine';
import { withAbilities, type Ability } from '../../../src/testing.ts';
import { BLUE, dec, game, hand, none, pick, PLAIN_BLUE, PLAIN_PURPLE, V } from '../helpers.ts';
import { errorsOf, expectValid, run } from '../m6b-w1/probe.ts';
import { pickable } from '../helpers-w3s.ts';

const search = (what: object = {}, to: object = { zone: 'hand' }) =>
  ({
    id: 'a',
    kind: 'activate',
    when: 'activateMain',
    effect: [
      {
        do: {
          move: {
            what: {
              from: 'deck',
              owner: 'you',
              filter: { cost: { eq: 2 } },
              pick: { upTo: 1 },
              reveal: true,
              ...what,
            },
            to,
          },
        },
      },
      { do: { shuffleDeck: 'you' } },
    ],
  }) as unknown as Ability;

const mk = (deck: string[] = [V.c1, V.c3, V.c2, V.c3, V.c1]) => {
  const g = game(
    { leader: PLAIN_BLUE, characters: [BLUE], deck, costArea: { active: 2, rested: 0 } },
    { leader: PLAIN_PURPLE },
  );
  g.state = withAbilities(g.state, BLUE, [search()]);
  return g;
};

describe('G1 a card searched from your deck, revealed and added to your hand', () => {
  it('validates; refuses a deck search that is not revealed, not yours, not to hand or not "up to"', () => {
    expectValid([search()]);
    expect(errorsOf(search({ reveal: undefined }))).not.toEqual([]);
    expect(errorsOf(search({ owner: 'opponent' }))).not.toEqual([]);
    expect(errorsOf(search({ pick: { exactly: 1 } }))).not.toEqual([]);
    expect(errorsOf(search({}, { zone: 'trash' }))).not.toEqual([]);
    // A deck card is never revealed outside such a move.
    expect(
      errorsOf({
        id: 'a',
        kind: 'activate',
        when: 'activateMain',
        effect: [
          { do: { select: { from: 'deck', owner: 'you', pick: { upTo: 1 }, reveal: true } } },
        ],
      }),
    ).not.toEqual([]);
  });

  it('offers the matches alone, in secret; the card taken goes to hand, shown to both; the deck is shuffled', () => {
    const g = mk();
    const before = g.events.length;
    const h0 = hand(g, 'p1').length;
    run(g);
    expect(dec(g)).toMatchObject({ kind: 'choose', player: 'p1' });
    const target = g.find('p1', 'deck', V.c2);
    expect(pickable(g)).toEqual([target]);
    pick(g, [target]);
    expect(hand(g, 'p1')).toHaveLength(h0 + 1);
    expect(hand(g, 'p1')).toContain(V.c2);
    expect(g.zone('p1', 'deck')).toHaveLength(4);
    const evs = g.events.slice(before);
    expect(evs.some((e) => e.type === 'Shuffled')).toBe(true);
    // p2 sees the revealed card and the move to hand by name, and no other deck card.
    const seen = projectEvents(evs, 'p2');
    expect(seen.filter((e) => e.type === 'CardRevealed').map((e) => e.card)).toEqual([V.c2]);
    const named = seen.map((e) => e.card).filter((c) => typeof c === 'string');
    expect(named.every((c) => c === V.c2 || c === BLUE)).toBe(true);
    expect(dec(g)).toMatchObject({ kind: 'main', player: 'p1' });
  });

  it('with no match it is still asked (the deck is secret); nothing is taken and the deck is shuffled', () => {
    const g = mk([V.c1, V.c3, V.c1]);
    const before = g.events.length;
    const h0 = hand(g, 'p1').length;
    run(g);
    expect(dec(g)).toMatchObject({ kind: 'choose', player: 'p1', max: 0 });
    none(g);
    expect(hand(g, 'p1')).toHaveLength(h0);
    const evs = g.events.slice(before);
    expect(evs.some((e) => e.type === 'CardRevealed')).toBe(false);
    expect(evs.some((e) => e.type === 'Shuffled')).toBe(true);
  });

  it('"up to": declining takes nothing, reveals nothing, and still shuffles', () => {
    const g = mk();
    const before = g.events.length;
    run(g);
    none(g);
    expect(hand(g, 'p1')).not.toContain(V.c2);
    expect(g.zone('p1', 'deck')).toHaveLength(5);
    const evs = g.events.slice(before);
    expect(evs.some((e) => e.type === 'CardRevealed')).toBe(false);
    expect(evs.some((e) => e.type === 'Shuffled')).toBe(true);
  });
});
