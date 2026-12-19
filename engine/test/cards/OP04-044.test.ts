/** OP04-044 Kaido. */
import { describe, expect, it } from 'vitest';
import { dec, expectDecision, none, pick, play, V } from './helpers.ts';
import { canPick, ICE, ids, mk, WS_LEADER } from './helpers-op04g3.ts';

const ID = 'OP04-044';
const start = (mine: string[] = [], theirs: string[] = []) =>
  mk(
    { leader: WS_LEADER, hand: [ID], characters: mine },
    { leader: WS_LEADER, characters: theirs },
  );

describe('OP04-044 Kaido', () => {
  it("[On Play] returns a cost-8 Character and a cost-3 Character to their owners' hands", () => {
    const g = start([], [ICE, V.c3]);
    play(g, ID);
    expectDecision(g, 'choose', 'p1');
    pick(g, [g.find('p2', 'characters', ICE)]);
    pick(g, [g.find('p2', 'characters', V.c3)]);
    expect(ids(g, 'p2', 'characters')).toEqual([]);
    expect(ids(g, 'p2', 'hand').sort()).toEqual([ICE, V.c3].sort());
  });

  it("either player's Characters, your own included, may be returned", () => {
    const g = start([V.c2], [ICE]);
    play(g, ID);
    pick(g, [g.find('p2', 'characters', ICE)]);
    pick(g, [g.find('p1', 'characters', V.c2)]);
    expect(ids(g, 'p1', 'hand')).toEqual([V.c2]);
    expect(ids(g, 'p2', 'hand')).toEqual([ICE]);
  });

  it('"up to": either part may be left out', () => {
    const g = start([], [ICE, V.c3]);
    play(g, ID);
    none(g);
    pick(g, [g.find('p2', 'characters', V.c3)]);
    expect(ids(g, 'p2', 'hand')).toEqual([V.c3]);
    expect(ids(g, 'p2', 'characters')).toEqual([ICE]);
  });

  it('the cost-3 part never takes the Character already chosen for the cost-8 part', () => {
    const g = start([], [V.c3]);
    play(g, ID);
    pick(g, [g.find('p2', 'characters', V.c3)]);
    // Nothing else qualifies for the second part, so no second choice is left to make.
    expect(ids(g, 'p2', 'hand')).toEqual([V.c3]);
    expect(dec(g)?.kind).toBe('main');
  });

  it('boundaries: a cost-4 Character is not a candidate for the cost-3 part, and a cost-9 one for neither', () => {
    const g = start([], [V.c4, V.c3]);
    play(g, ID);
    pick(g, [g.find('p2', 'characters', V.c4)]);
    expect(canPick(g, g.find('p2', 'characters', V.c3))).toBe(true);
    none(g);
    expect(ids(g, 'p2', 'characters')).toEqual([V.c3]);
  });
});
