/** EB01-052 Viola. */
import { describe, expect, it } from 'vitest';
import { project, projectEvents, type ProjectedView } from '@optcg/engine';
import type { TestGame } from '../fixtures/index.ts';
import { dec, expectDecision, game, option, play, PLAIN_BLUE, PLAIN_PURPLE, V } from './helpers.ts';

const ID = 'EB01-052';
const up = (card: string) => ({ card, faceUp: true });
const start = (
  oppLife: unknown[] = [V.c6, up(V.c4), V.c5],
  myLife: unknown[] = [up(V.c1), V.c2, up(V.c3)],
) =>
  game(
    { leader: PLAIN_PURPLE, hand: [ID], costArea: { active: 5, rested: 0 }, life: myLife as never },
    { leader: PLAIN_BLUE, life: oppLife as never },
  );
const lifeOf = (g: TestGame, p: 'p1' | 'p2') => g.zone(p, 'life').map((c) => c.card);
const faces = (g: TestGame, p: 'p1' | 'p2') => g.zone(p, 'life').map((c) => c.faceUp);
const view = (g: TestGame, p: 'p1' | 'p2') => project(g.state, p) as unknown as ProjectedView;
const mode = (g: TestGame, i: 0 | 1) => {
  const d = expectDecision(g, 'choose', 'p1');
  expect(d.options).toHaveLength(2);
  option(g, d.options![i]!.id);
};

describe('EB01-052 Viola', () => {
  it('has [Blocker]', () => {
    const g = start();
    play(g, ID);
    mode(g, 1);
    expect(g.card(g.find('p1', 'characters', ID)).keywords).toContain('Blocker');
  });

  it("[On Play] mode 1: look at all of your opponent's Life and place it back in the order you choose", () => {
    const g = start();
    play(g, ID);
    mode(g, 0);
    expect(
      view(g, 'p1')
        .looking.map((c) => c.card)
        .sort(),
    ).toEqual([V.c4, V.c5, V.c6].sort());
    expect(view(g, 'p2').looking).toEqual([]);
    expectDecision(g, 'order', 'p1');
    g.act({ type: 'order', first: g.find('p2', 'life', V.c5) });
    g.act({ type: 'order', first: g.find('p2', 'life', V.c6) });
    expect(lifeOf(g, 'p2')).toEqual([V.c5, V.c6, V.c4]);
    expect(dec(g)).toMatchObject({ kind: 'main', player: 'p1' });
  });

  it('QA-EB01 EB01-052 Q20: face-up Life cards go back face-up, face-down ones face-down', () => {
    const g = start();
    play(g, ID);
    mode(g, 0);
    g.act({ type: 'order', first: g.find('p2', 'life', V.c4) });
    g.act({ type: 'order', first: g.find('p2', 'life', V.c5) });
    expect(lifeOf(g, 'p2')).toEqual([V.c4, V.c5, V.c6]);
    expect(faces(g, 'p2')).toEqual([true, false, false]);
  });

  it('your opponent does not learn the order of their face-down cards', () => {
    const g = start();
    play(g, ID);
    mode(g, 0);
    g.act({ type: 'order', first: g.find('p2', 'life', V.c5) });
    g.act({ type: 'order', first: g.find('p2', 'life', V.c6) });
    expect(Object.keys(view(g, 'p2').known).filter((k) => k.startsWith('p2.life'))).toEqual([]);
    expect(JSON.stringify(projectEvents(g.events, 'p2'))).not.toContain(V.c5);
  });

  it('[On Play] mode 2: turns all of your Life cards face-down', () => {
    const g = start();
    play(g, ID);
    mode(g, 1);
    expect(faces(g, 'p1')).toEqual([false, false, false]);
  });

  it('QA-EB01 EB01-052 Q21: turning them face-down does not change their order', () => {
    const g = start();
    play(g, ID);
    mode(g, 1);
    expect(lifeOf(g, 'p1')).toEqual([V.c1, V.c2, V.c3]);
    expect(dec(g)).toMatchObject({ kind: 'main', player: 'p1' });
  });

  it('reading R14: mode 1 may be chosen with no opponent Life, and does nothing', () => {
    const g = start([]);
    play(g, ID);
    mode(g, 0);
    expect(dec(g)).toMatchObject({ kind: 'main', player: 'p1' });
  });
});
