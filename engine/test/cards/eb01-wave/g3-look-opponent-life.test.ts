/**
 * EB-01 wave, G3: "look at all of your opponent's Life cards and place them back in their Life area
 * in any order" (EB01-052 Viola). `lookAtLife` `{ owner: 'opponent', n: 'all' }`: the controller
 * looks and orders, the cards stay in the opponent's Life with their face state (QA-EB01 Q20), and
 * the opponent learns nothing. Planted on vanilla cards; each test but the control fails with the
 * gap reverted.
 */
import { describe, expect, it } from 'vitest';
import { project, projectEvents, type ProjectedView } from '@optcg/engine';
import { withAbilities } from '../../../src/testing.ts';
import { BLUE, dec, game, PLAIN_BLUE, PLAIN_PURPLE, V } from '../helpers.ts';
import { errorsOf, main, run } from '../m6b-w1/probe.ts';

const lookAll = { do: { lookAtLife: { owner: 'opponent', n: 'all', place: 'anyOrder' } } };

const mk = (life: unknown[] = [V.c6, { card: V.c4, faceUp: true }, V.c5]) => {
  const g = game(
    { leader: PLAIN_PURPLE, characters: [BLUE], life: [V.c1, V.c2] },
    { leader: PLAIN_BLUE, life: life as never },
  );
  g.state = withAbilities(g.state, BLUE, [main([lookAll] as never)]);
  return g;
};
type G = ReturnType<typeof mk>;
const lifeOf = (g: G, p: 'p1' | 'p2') => g.zone(p, 'life').map((c) => c.card);
const view = (g: G, p: 'p1' | 'p2') => project(g.state, p) as unknown as ProjectedView;

describe("G3 look at all of your opponent's Life cards, any order", () => {
  it('validates', () => {
    expect(
      errorsOf({ id: 'a', kind: 'activate', when: 'activateMain', effect: [lookAll] }),
    ).toEqual([]);
  });

  it('the controller sees all three and the chosen order is the new order, faces kept (QA-EB01 Q20)', () => {
    const g = mk();
    run(g);
    expect(
      view(g, 'p1')
        .looking.map((c) => c.card)
        .sort(),
    ).toEqual([V.c4, V.c5, V.c6].sort());
    expect(view(g, 'p2').looking).toEqual([]);
    expect(dec(g)).toMatchObject({ kind: 'order', player: 'p1' });
    expect(dec(g)!.prompt).toContain("your opponent's Life cards");
    g.act({ type: 'order', first: g.find('p2', 'life', V.c5) });
    g.act({ type: 'order', first: g.find('p2', 'life', V.c4) });
    expect(lifeOf(g, 'p2')).toEqual([V.c5, V.c4, V.c6]);
    expect(g.zone('p2', 'life').map((c) => c.faceUp)).toEqual([false, true, false]);
    // Your own Life is untouched.
    expect(lifeOf(g, 'p1')).toEqual([V.c1, V.c2]);
    expect(dec(g)).toMatchObject({ kind: 'main', player: 'p1' });
    expect(g.eventsOfType('CardMoved').filter((e) => e.from === 'life')).toHaveLength(0);
  });

  it('the controller remembers the order; the opponent learns nothing new', () => {
    const g = mk();
    run(g);
    g.act({ type: 'order', first: g.find('p2', 'life', V.c6) });
    g.act({ type: 'order', first: g.find('p2', 'life', V.c5) });
    const mine = view(g, 'p1').known;
    expect([mine['p2.life.0'], mine['p2.life.1']]).toEqual([V.c6, V.c5]);
    const theirs = view(g, 'p2').known;
    expect(Object.keys(theirs).filter((k) => k.startsWith('p2.life'))).toEqual([]);
    expect(JSON.stringify(projectEvents(g.events, 'p2'))).not.toContain(V.c6);
  });

  it('control: with no opponent Life nothing is asked', () => {
    const g = mk([]);
    run(g);
    expect(dec(g)).toMatchObject({ kind: 'main', player: 'p1' });
  });
});
