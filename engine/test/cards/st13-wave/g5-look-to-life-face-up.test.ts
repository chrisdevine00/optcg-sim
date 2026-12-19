/**
 * ST-10-14 wave, G5: a look at the deck that adds a card "to the top of your Life cards face-up"
 * (ST13-002 Portgas.D.Ace): `Take.faceUp` on a take to `lifeTop`. Planted on a vanilla; every test
 * fails with the gap reverted (the probe is validated).
 */
import { describe, expect, it } from 'vitest';
import { project } from '@optcg/engine';
import { dec, game, none, PLAIN_BLUE, PLAIN_PURPLE, BLUE, times, V } from '../helpers.ts';
import { expectMain } from '../helpers-a09g4.ts';
import { errorsOf, main, run } from '../m6b-w1/probe.ts';
import { withAbilities } from '../../../src/testing.ts';
import type { TestGame } from '../../fixtures/index.ts';

const look = {
  do: {
    lookAtTop: {
      n: 5,
      take: [
        {
          pick: { upTo: 1 },
          filter: { all: [{ category: ['Character'] }, { cost: { eq: 5 } }] },
          to: 'lifeTop',
          faceUp: true,
        },
      ],
      rest: 'bottomAnyOrder',
    },
  },
};

function mk(deck: string[]): TestGame {
  const g = game({ leader: PLAIN_PURPLE, characters: [BLUE], deck }, { leader: PLAIN_BLUE });
  g.state = withAbilities(g.state, BLUE, [main([look as never])]);
  return g;
}
const p2Sees = (g: TestGame, card: string) =>
  JSON.stringify((project(g.state, 'p2') as { zones: unknown }).zones).includes(card);

describe('G5 a look that adds a card to the top of your Life face-up', () => {
  it('validates; refuses faceUp on a take to the hand', () => {
    const bad = JSON.parse(JSON.stringify(look));
    bad.do.lookAtTop.take[0].to = 'hand';
    expect(errorsOf({ id: 'a', kind: 'activate', when: 'activateMain', effect: [look] })).toEqual(
      [],
    );
    expect(
      errorsOf({ id: 'a', kind: 'activate', when: 'activateMain', effect: [bad] }),
    ).not.toEqual([]);
  });

  it('a cost-5 Character among the top 5 becomes the top Life card face-up, seen by both players; the other 4 go to the bottom', () => {
    const g = mk([V.c1, V.c5, V.c2, V.c3, V.c4, ...times(5, BLUE)]);
    run(g);
    g.act({ type: 'pick', choice: g.find('p1', 'deck', V.c5) });
    if (dec(g)?.kind === 'choose') g.act({ type: 'done' });
    expectMain(g);
    const top = g.zone('p1', 'life')[0]!;
    expect(top.card).toBe(V.c5);
    expect(top.faceUp).toBe(true);
    expect(g.life('p1')).toBe(4);
    expect(p2Sees(g, V.c5)).toBe(true);
    expect(
      g
        .zone('p1', 'deck')
        .slice(-4)
        .map((c) => c.card)
        .sort(),
    ).toEqual([V.c1, V.c2, V.c3, V.c4].sort());
  });

  it('with none among the top 5 nothing enters Life', () => {
    const g = mk([V.c1, V.c2, V.c3, V.c4, V.c6, ...times(5, BLUE)]);
    run(g);
    none(g);
    expectMain(g);
    expect(g.life('p1')).toBe(3);
    expect(g.zone('p1', 'life').every((c) => !c.faceUp)).toBe(true);
  });
});
