/** EB06-022 Arlong (preview). */
import { describe, expect, it } from 'vitest';
import { game, hand, pick, PLAIN_BLUE, PLAIN_PURPLE, play, V } from './helpers.ts';
import { canPick } from './helpers-w3s.ts';

const ID = 'EB06-022';
/** {Fish-Man} vanilla Character, cost 1, and one of cost 2. */
const FISH1 = 'OP16-023';
const FISH2 = 'OP02-033';
/** A {Fish-Man} Leader, and one that is not. */
const FISH_LEADER = 'OP06-020';

const mk = (leader: string, p1hand: string[] = [ID]) =>
  game(
    { leader, hand: p1hand, costArea: { active: 7, rested: 0 }, deck: [V.c1, V.c2, V.c3, V.c4] },
    { leader: PLAIN_BLUE },
  );

describe('EB06-022 Arlong', () => {
  it('has [Rush] with a {Fish-Man} Leader, and not without', () => {
    for (const [leader, rush] of [
      [FISH_LEADER, true],
      [PLAIN_PURPLE, false],
    ] as const) {
      const g = mk(leader);
      play(g, ID);
      const has = g.card(g.find('p1', 'characters', ID)).keywords.includes('Rush');
      expect(has, leader).toBe(rush);
    }
  });

  it('[On Play] draws 3, then plays up to 1 cost 1 {Fish-Man} Character from your hand', () => {
    const g = mk(PLAIN_PURPLE, [ID, FISH1, FISH2]);
    play(g, ID);
    expect(hand(g, 'p1')).toHaveLength(5);
    expect(canPick(g, g.find('p1', 'hand', FISH1))).toBe(true);
    expect(canPick(g, g.find('p1', 'hand', FISH2))).toBe(false); // cost 2
    pick(g, [g.find('p1', 'hand', FISH1)]);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([ID, FISH1]);
  });

  it('the play is optional', () => {
    const g = mk(PLAIN_PURPLE, [ID, FISH1]);
    play(g, ID);
    pick(g, []);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([ID]);
  });
});
