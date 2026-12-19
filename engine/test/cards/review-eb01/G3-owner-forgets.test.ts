/**
 * Review m6b-EB-01: the EB-01 wave G3 (`lookAtLife` owner 'opponent', n 'all') makes the Life's
 * owner forget the face-down Life cards they knew (they did not see the new order). The wave tests
 * cover "the opponent learns nothing" but not a card the owner already knew; this probe does, on the
 * real EB01-052 Viola. Face-down Life cards are positional in the projection, so forgetting is the
 * whole of it (no handle links the card to its new place).
 */
import { describe, expect, it } from 'vitest';
import { project, type GameState, type ProjectedView } from '@optcg/engine';
import { internals } from '../../../src/testing.ts';
import { dec, expectDecision, game, option, play, PLAIN_BLUE, V } from '../helpers.ts';

const VIOLA = 'EB01-052';

describe('review EB-01: Viola reorders the opponent’s Life; the owner forgets what they knew', () => {
  it('a face-down Life card the owner knew is no longer known to them after the reorder', () => {
    const g = game(
      { leader: 'EB01-040', hand: [VIOLA], costArea: { active: 5, rested: 0 }, life: [V.c1] },
      { leader: PLAIN_BLUE, life: [V.c4, V.c5, V.c6] },
    );
    const known = g.find('p2', 'life', V.c6);
    const s = internals(g.state);
    g.state = { ...s, known: { ...s.known, p2: [...s.known.p2, known] } } as unknown as GameState;
    expect((project(g.state, 'p2') as unknown as ProjectedView).known['p2.life.2']).toBe(V.c6);
    play(g, VIOLA);
    const d = expectDecision(g, 'choose', 'p1');
    option(g, d.options![0]!.id);
    expect(dec(g)).toMatchObject({ kind: 'order', player: 'p1' });
    g.act({ type: 'order', first: known });
    g.act({ type: 'order', first: g.find('p2', 'life', V.c4) });
    expect(g.zone('p2', 'life').map((c) => c.card)).toEqual([V.c6, V.c4, V.c5]);
    const theirs = (project(g.state, 'p2') as unknown as ProjectedView).known;
    expect(Object.keys(theirs).filter((k) => k.startsWith('p2.life'))).toEqual([]);
    const mine = (project(g.state, 'p1') as unknown as ProjectedView).known;
    expect([mine['p2.life.0'], mine['p2.life.1'], mine['p2.life.2']]).toEqual([V.c6, V.c4, V.c5]);
  });
});
