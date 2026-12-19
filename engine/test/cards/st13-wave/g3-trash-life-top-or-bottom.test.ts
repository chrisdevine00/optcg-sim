/**
 * ST-10-14 wave, G3: a cost "trash 1 card from the top or bottom of your Life cards" (ST13-005
 * Emporio.Ivankov, ST13-008 Sabo): `trashLife: { n: 1, from: 'topOrBottom' }`. Planted on a
 * vanilla; every test fails with the gap reverted (the probe is validated).
 */
import { describe, expect, it } from 'vitest';
import { dec, game, option, PLAIN_BLUE, PLAIN_PURPLE, BLUE, trash, V } from '../helpers.ts';
import { errorsOf, main, offered, run } from '../m6b-w1/probe.ts';
import { withAbilities, type Ability } from '../../../src/testing.ts';
import type { TestGame } from '../../fixtures/index.ts';

const cost = { trashLife: { n: 1, from: 'topOrBottom' } };
const ko = {
  do: {
    ko: {
      from: 'characters',
      owner: 'opponent',
      filter: { cost: { lte: 5 } },
      pick: { upTo: 1 },
    },
  },
};
const trig = { id: 't', kind: 'trigger', effect: [{ do: { draw: 1 } }] } as unknown as Ability;

function mk(life: string[]): TestGame {
  const g = game(
    { leader: PLAIN_PURPLE, characters: [BLUE], life },
    { leader: PLAIN_BLUE, characters: [V.c5] },
  );
  g.state = withAbilities(g.state, BLUE, [main([ko as never], [cost as never])]);
  if (life.includes(V.c3)) g.state = withAbilities(g.state, V.c3, [trig]);
  return g;
}

describe('G3 a cost: trash 1 card from the top or bottom of your Life cards', () => {
  it('validates; refuses n 2 and from top', () => {
    expect(
      errorsOf({ id: 'a', kind: 'activate', when: 'activateMain', cost: [cost], effect: [ko] }),
    ).toEqual([]);
    for (const bad of [
      { trashLife: { n: 2, from: 'topOrBottom' } },
      { trashLife: { n: 1, from: 'top' } },
    ])
      expect(
        errorsOf({ id: 'a', kind: 'activate', when: 'activateMain', cost: [bad], effect: [ko] }),
      ).not.toEqual([]);
  });

  it('with 2 Life cards the player picks the bottom: it is trashed face up, no [Trigger] is offered, and the K.O. follows', () => {
    const g = mk([V.c1, V.c3]);
    run(g);
    option(g, 'bottom');
    expect(trash(g, 'p1')).toEqual([V.c3]);
    expect(g.zone('p1', 'life').map((c) => c.card)).toEqual([V.c1]);
    expect(dec(g)?.kind).not.toBe('trigger');
    expect(dec(g)?.kind).toBe('choose');
    g.act({ type: 'pick', choice: g.find('p2', 'characters', V.c5) });
    expect(trash(g, 'p2')).toEqual([V.c5]);
  });

  it('with 1 Life card nothing is asked: it is trashed', () => {
    const g = mk([V.c1]);
    run(g);
    expect(trash(g, 'p1')).toEqual([V.c1]);
    expect(g.life('p1')).toBe(0);
  });

  it('with 0 Life cards the ability is not offered', () => {
    const g = mk([]);
    expect(offered(g)).toBe(false);
    const h = mk([V.c1]);
    expect(offered(h)).toBe(true);
  });
});
