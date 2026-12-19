/**
 * OP-03 wave, G4: "Look at 5 cards from the top of your deck and trash up to 2 cards. Then, place
 * the rest at the bottom of your deck in any order" (OP03-083 Corgy). `lookAtTop` gains a take `to:
 * 'trash'`: the chosen cards go face-up to the trash. Planted on a vanilla card; each test but the
 * control fails with the gap reverted.
 */
import { describe, expect, it } from 'vitest';
import { withAbilities } from '../../../src/testing.ts';
import { game, none, pick, PLAIN_BLUE, PLAIN_PURPLE, trash, V } from '../helpers.ts';
import { idsOf, pickableCards, settle } from '../helpers-op13g3.ts';
import { errorsOf, main, run } from '../m6b-w1/probe.ts';

const look = (extra: object = {}) =>
  main([
    {
      do: {
        lookAtTop: {
          n: 5,
          take: [{ pick: { upTo: 2 }, to: 'trash', ...extra }],
          rest: 'bottomAnyOrder',
        },
      },
    },
  ]);

const mk = (deck: string[]) => {
  const g = game({ leader: PLAIN_PURPLE, characters: ['OP02-060'], deck }, { leader: PLAIN_BLUE });
  g.state = withAbilities(g.state, 'OP02-060', [look()]);
  return g;
};

describe('G4 "look at the top cards and trash up to N"', () => {
  it('validates; refuses a reveal on a take to the trash', () => {
    expect(errorsOf(look())).toEqual([]);
    expect(
      errorsOf({
        id: 'a',
        kind: 'activate',
        when: 'activateMain',
        effect: [
          {
            do: {
              lookAtTop: {
                n: 5,
                take: [{ pick: { upTo: 2 }, to: 'trash', reveal: true }],
                rest: 'bottomAnyOrder',
              },
            },
          },
        ],
      }),
    ).not.toEqual([]);
  });

  it('2 of 5 chosen go to the trash face-up; the 3 others to the bottom', () => {
    const g = mk([V.c1, V.c2, V.c3, V.c4, V.c5, V.c6]);
    run(g);
    expect(pickableCards(g).sort()).toEqual([V.c1, V.c2, V.c3, V.c4, V.c5].sort());
    pick(g, [g.find('p1', 'deck', V.c2), g.find('p1', 'deck', V.c4)]);
    settle(g);
    expect(trash(g, 'p1').sort()).toEqual([V.c2, V.c4].sort());
    expect(g.zone('p1', 'trash').every((c) => c.faceUp !== false)).toBe(true);
    const deck = idsOf(g, 'p1', 'deck');
    expect(deck[0]).toBe(V.c6);
    expect(deck.slice(1).sort()).toEqual([V.c1, V.c3, V.c5].sort());
  });

  it('choosing none sends all 5 to the bottom', () => {
    const g = mk([V.c1, V.c2, V.c3, V.c4, V.c5, V.c6]);
    run(g);
    none(g);
    settle(g);
    expect(trash(g, 'p1')).toEqual([]);
    expect(idsOf(g, 'p1', 'deck')).toHaveLength(6);
    expect(idsOf(g, 'p1', 'deck')[0]).toBe(V.c6);
  });

  it('with 3 cards in the deck the look is 3', () => {
    const g = mk([V.c1, V.c2, V.c3]);
    run(g);
    expect(pickableCards(g).sort()).toEqual([V.c1, V.c2, V.c3].sort());
    pick(g, [g.find('p1', 'deck', V.c1), g.find('p1', 'deck', V.c2)]);
    settle(g);
    expect(trash(g, 'p1').sort()).toEqual([V.c1, V.c2].sort());
    expect(idsOf(g, 'p1', 'deck')).toEqual([V.c3]);
  });
});
