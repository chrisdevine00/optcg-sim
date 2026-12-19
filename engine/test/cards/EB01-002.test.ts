/** EB01-002 Izo. */
import { describe, expect, it } from 'vitest';
import {
  accept,
  dec,
  decline,
  don,
  expectDecision,
  pick,
  play,
  trash,
  V,
  PLAIN_BLUE,
} from './helpers.ts';
import { ids, mk, offeredPicks, p2Attacks, WANO_LEADER, WB_LEADER } from './helpers-eb01g1.ts';

const ID = 'EB01-002';

describe('EB01-002 Izo', () => {
  it('[On Play]: gives 1 rested DON!! to your Leader or 1 of your Characters', () => {
    const g = mk({ hand: [ID], characters: [V.c1] });
    play(g, ID);
    expect(offeredPicks(g).sort()).toEqual(
      [g.leader('p1'), g.find('p1', 'characters', V.c1), g.find('p1', 'characters', ID)].sort(),
    );
    pick(g, [g.find('p1', 'characters', V.c1)]);
    expect(g.card(g.find('p1', 'characters', V.c1)).don).toBe(1);
    expect(don(g, 'p1')).toMatchObject({ active: 5, rested: 4 });
  });

  const attacked = (leader: string, hand: string[] = [V.c1]) =>
    p2Attacks({ leader, characters: [ID], hand }, V.c5, [V.c5]);

  it("[On Your Opponent's Attack] [Once Per Turn]: trash 1 card; with a {Whitebeard Pirates} Leader, -2000 power this turn", () => {
    const g = attacked(WB_LEADER);
    expectDecision(g, 'optional', 'p1');
    accept(g);
    pick(g, [g.find('p1', 'hand', V.c1)]);
    expect(offeredPicks(g).sort()).toEqual(
      [g.leader('p2'), g.find('p2', 'characters', V.c5)].sort(),
    );
    pick(g, [g.find('p2', 'characters', V.c5)]);
    expect(g.power(g.find('p2', 'characters', V.c5))).toBe(5000);
    expect(trash(g, 'p1')).toEqual([V.c1]);
  });

  it('a {Land of Wano} Leader also satisfies the condition', () => {
    const g = attacked(WANO_LEADER);
    accept(g);
    pick(g, [g.find('p1', 'hand', V.c1)]);
    pick(g, [g.leader('p2')]);
    expect(g.power(g.leader('p2'))).toBe(3000);
  });

  it('R2: with another Leader the card is still trashed (the condition is read on resolution) and nothing happens', () => {
    const g = attacked(PLAIN_BLUE);
    accept(g);
    pick(g, [g.find('p1', 'hand', V.c1)]);
    expect(trash(g, 'p1')).toEqual([V.c1]);
    expect(g.power(g.find('p2', 'characters', V.c5))).toBe(7000);
    expect(dec(g)?.kind).toBe('block');
  });

  it('may be declined: nothing is trashed', () => {
    const g = attacked(WB_LEADER);
    decline(g);
    expect(trash(g, 'p1')).toEqual([]);
    expect(ids(g, 'p1', 'hand')).toEqual([V.c1]);
  });

  it('"up to 1": the card is trashed even if no target is chosen', () => {
    const g = attacked(WB_LEADER);
    accept(g);
    pick(g, [g.find('p1', 'hand', V.c1)]);
    g.act({ type: 'done' });
    expect(trash(g, 'p1')).toEqual([V.c1]);
    expect(g.power(g.find('p2', 'characters', V.c5))).toBe(7000);
  });
});
