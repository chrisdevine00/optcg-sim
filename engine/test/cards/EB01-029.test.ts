/** EB01-029 Sorry. I'm a Goner.. */
import { describe, expect, it } from 'vitest';
import { dec, hand, none, pick, V } from './helpers.ts';
import { counterGame, ids, offeredPicks } from './helpers-eb01g1.ts';
import { triggerHit } from './helpers-robin.ts';

const ID = 'EB01-029';
const start = (top: string, characters: string[] = [V.c1, V.c2]) =>
  counterGame(
    ID,
    { leader: 'ST01-001', hand: [ID], deck: [top, V.c3, V.c2, V.c1], characters },
    [],
  );

describe("EB01-029 Sorry. I'm a Goner.", () => {
  it('[Counter]: reveals the top card; with cost 4 or more, returns a Character to the hand, then puts the revealed card at the bottom', () => {
    const g = start(V.c4);
    expect(offeredPicks(g).sort()).toEqual(
      [g.find('p1', 'characters', V.c1), g.find('p1', 'characters', V.c2)].sort(),
    );
    pick(g, [g.find('p1', 'characters', V.c1)]);
    expect(hand(g, 'p1')).toEqual([V.c1]);
    expect(ids(g, 'p1', 'deck')).toEqual([V.c3, V.c2, V.c1, V.c4]);
  });

  it('QA-EB01 EB01-029: with cost 3 or less nothing is returned and the revealed card stays on top', () => {
    const g = start(V.c3);
    expect(dec(g)?.kind).toBe('counter');
    expect(hand(g, 'p1')).toEqual([]);
    expect(ids(g, 'p1', 'deck')).toEqual([V.c3, V.c3, V.c2, V.c1]);
    expect(ids(g, 'p1', 'characters')).toEqual([V.c1, V.c2]);
  });

  it('boundary: cost exactly 4 counts, cost 3 does not (checked above)', () => {
    const g = start(V.c4);
    expect(g.zone('p1', 'characters')).toHaveLength(2);
    expect(dec(g)?.kind).toBe('choose');
  });

  it('R6: "up to 1": returning nothing still puts the revealed card at the bottom', () => {
    const g = start(V.c5);
    none(g);
    expect(hand(g, 'p1')).toEqual([]);
    expect(ids(g, 'p1', 'deck').at(-1)).toBe(V.c5);
    expect(ids(g, 'p1', 'deck')[0]).toBe(V.c3);
  });

  it('with no Characters of mine and cost 4 or more, the revealed card still goes to the bottom', () => {
    const g = start(V.c6, []);
    expect(ids(g, 'p1', 'deck').at(-1)).toBe(V.c6);
  });

  it('[Trigger]: returns a Character with a cost of 8 or less (either side) to its owner hand', () => {
    const g = triggerHit(ID, {}, [V.c6]);
    g.act({ type: 'trigger', activate: true });
    pick(g, [g.find('p2', 'characters', V.c6)]);
    expect(hand(g, 'p2')).toEqual([V.c6]);
  });
});
