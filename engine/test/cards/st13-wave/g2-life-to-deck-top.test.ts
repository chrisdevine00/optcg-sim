/**
 * ST-10-14 wave, G2: "look at all of your Life cards, place 1 card at the top of your deck and
 * place the rest back in any order" (ST13-004 Edward.Newgate, ST13-016 Yamato): `lookAtLife` with
 * `toDeckTop: 1`. Planted on a vanilla; every test fails with the gap reverted (the probe is validated).
 */
import { describe, expect, it } from 'vitest';
import { project, type ProjectedView } from '@optcg/engine';
import { dec, game, PLAIN_BLUE, PLAIN_PURPLE, BLUE, V } from '../helpers.ts';
import { errorsOf, main, run } from '../m6b-w1/probe.ts';
import { withAbilities } from '../../../src/testing.ts';
import type { TestGame } from '../../fixtures/index.ts';

const look = { lookAtLife: { owner: 'you', n: 'all', place: 'anyOrder', toDeckTop: 1 } };
const up = (card: string) => ({ card, faceUp: true });

function mk(life: (string | { card: string; faceUp: boolean })[]): TestGame {
  const g = game({ leader: PLAIN_PURPLE, characters: [BLUE], life }, { leader: PLAIN_BLUE });
  g.state = withAbilities(g.state, BLUE, [main([{ do: look } as never])]);
  return g;
}
const lifeOf = (g: TestGame) => g.zone('p1', 'life').map((c) => [c.card, c.faceUp]);
const fromLife = (g: TestGame) => g.eventsOfType('CardMoved').filter((e) => e.from === 'life');

describe('G2 look at all your Life cards, 1 to the top of your deck', () => {
  it('validates; refuses toDeckTop 2 and toDeckTop on a one-card look', () => {
    expect(
      errorsOf({ id: 'a', kind: 'activate', when: 'activateMain', effect: [{ do: look }] }),
    ).toEqual([]);
    expect(
      errorsOf({
        id: 'a',
        kind: 'activate',
        when: 'activateMain',
        effect: [{ do: { lookAtLife: { ...look.lookAtLife, toDeckTop: 2 } } }],
      }),
    ).not.toEqual([]);
    expect(
      errorsOf({
        id: 'a',
        kind: 'activate',
        when: 'activateMain',
        effect: [
          { do: { lookAtLife: { owner: 'you', n: 1, place: 'topOrBottom', toDeckTop: 1 } } },
        ],
      }),
    ).not.toEqual([]);
  });

  it('QA-ST13 Q7, Q8: the chosen face-up card is the new deck top, face-down; the other two keep their face states in the chosen order', () => {
    const g = mk([V.c1, up(V.c2), up(V.c3)]);
    run(g);
    expect(dec(g)?.kind).toBe('choose');
    // Only you see the cards.
    const p2 = project(g.state, 'p2') as unknown as ProjectedView;
    expect(p2.looking).toEqual([]);
    g.act({ type: 'pick', choice: g.find('p1', 'life', V.c2) });
    const top = g.zone('p1', 'deck')[0]!;
    expect(top.card).toBe(V.c2);
    expect(top.faceUp).toBe(false);
    expect(dec(g)?.kind).toBe('order');
    g.act({ type: 'order', first: g.find('p1', 'life', V.c3) });
    expect(lifeOf(g)).toEqual([
      [V.c3, true],
      [V.c1, false],
    ]);
    expect(fromLife(g)).toHaveLength(1);
    expect(dec(g)?.kind).toBe('main');
  });

  it('with 1 Life card it goes to the deck without a question; Life is 0', () => {
    const g = mk([up(V.c4)]);
    run(g);
    expect(g.life('p1')).toBe(0);
    expect(g.zone('p1', 'deck')[0]!.card).toBe(V.c4);
    expect(dec(g)?.kind).toBe('main');
  });

  it('with 0 Life cards nothing happens', () => {
    const g = mk([]);
    const deck = g.zone('p1', 'deck').length;
    run(g);
    expect(g.zone('p1', 'deck')).toHaveLength(deck);
    expect(dec(g)?.kind).toBe('main');
  });
});
