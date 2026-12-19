/** OP01-105 Bao Huang (OP-01 wave G2). */
import { describe, expect, it } from 'vitest';
import { project, projectEvents, type GameState, type ProjectedView } from '@optcg/engine';
import { dec, game, PLAIN_BLUE, PLAIN_PURPLE, play, V } from './helpers.ts';

const ID = 'OP01-105';
const EVENT = 'OP03-056';

const mk = (p2Hand: string[]) =>
  game(
    { leader: PLAIN_PURPLE, hand: [ID], costArea: { active: 10, rested: 0 } },
    { leader: PLAIN_BLUE, hand: p2Hand },
  );
const revealed = (g: ReturnType<typeof mk>, n: number, viewer: 'p1' | 'p2') =>
  projectEvents(g.events.slice(n), viewer).filter(
    (e) => e.type === 'CardRevealed' && e.reason !== 'play',
  );
const known = (s: GameState) =>
  Object.entries((project(s, 'p1') as unknown as ProjectedView).known)
    .filter(([k]) => k.startsWith('p2.hand'))
    .map(([, v]) => v);

describe('OP01-105 Bao Huang', () => {
  it("[On Play]: 2 cards of the opponent's hand are revealed to both players; the hand is unchanged", () => {
    const g = mk([V.c1, V.c2, V.c3, EVENT]);
    const n = g.events.length;
    play(g, ID);
    const shown = revealed(g, n, 'p1').map((e) => e.card as string);
    expect(shown).toHaveLength(2);
    expect(revealed(g, n, 'p2').map((e) => e.card)).toEqual(shown);
    expect(g.zone('p2', 'hand')).toHaveLength(4);
    expect(known(g.state).sort()).toEqual(shown.slice().sort());
  });

  it('the cards are chosen face-down: no choice is shown to either player (QA-OP01 Q85, Q86)', () => {
    const g = mk([V.c1, V.c2, V.c3]);
    play(g, ID);
    // Played with 10 active DON!!: the next decision is p1's Main again, with no pick between.
    expect(dec(g)).toMatchObject({ kind: 'main', player: 'p1' });
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([ID]);
  });

  it('the 2 cards are chosen together and revealed together (QA-OP01 Q87)', () => {
    const g = mk([V.c1, V.c2, V.c3]);
    const n = g.events.length;
    play(g, ID);
    const evs = g.events.slice(n);
    const at = evs.flatMap((e, i) => (e.type === 'CardRevealed' && e.reason !== 'play' ? [i] : []));
    expect(at).toHaveLength(2);
    expect(at[1]).toBe(at[0]! + 1); // one after the other, nothing between
  });

  it('with 1 card in that hand, that card is revealed', () => {
    const g = mk([EVENT]);
    const n = g.events.length;
    play(g, ID);
    expect(revealed(g, n, 'p2').map((e) => e.card)).toEqual([EVENT]);
  });

  it('with an empty hand nothing is revealed', () => {
    const g = mk([]);
    const n = g.events.length;
    play(g, ID);
    expect(revealed(g, n, 'p1')).toEqual([]);
    expect(dec(g)).toMatchObject({ kind: 'main', player: 'p1' });
  });
});
