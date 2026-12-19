/** EB01-009 Just Shut Up and Come with Us!!!!. */
import { describe, expect, it } from 'vitest';
import { dec, none, pick, V } from './helpers.ts';
import { ANIMAL, counterGame, ids, offeredPicks } from './helpers-eb01g1.ts';
import { settleOrder } from './helpers-robin.ts';

const ID = 'EB01-009';
const deck = [V.c4, ANIMAL.c4, ANIMAL.c2, V.c3, ANIMAL.c1, V.c2, V.c1];
const start = (d: string[] = deck) =>
  counterGame(ID, { leader: 'ST01-001', hand: [ID], deck: d, characters: [] }, []);

describe('EB01-009 Just Shut Up and Come with Us!!!!', () => {
  it('[Counter]: looks at 5, plays an {Animal} Character with cost 3 or less, the rest go to the bottom', () => {
    const g = start();
    expect(offeredPicks(g).sort()).toEqual(
      [g.find('p1', 'deck', ANIMAL.c2), g.find('p1', 'deck', ANIMAL.c1)].sort(),
    );
    pick(g, [g.find('p1', 'deck', ANIMAL.c2)]);
    settleOrder(g);
    expect(ids(g, 'p1', 'characters')).toEqual([ANIMAL.c2]);
    expect(g.zone('p1', 'deck')).toHaveLength(6);
    // The 2 cards that were not looked at stay on top; the 4 rest cards went below them.
    expect(ids(g, 'p1', 'deck').slice(0, 2)).toEqual([V.c2, V.c1]);
  });

  it('boundary: an {Animal} Character of cost 4 is not offered', () => {
    const g = start();
    expect(offeredPicks(g)).not.toContain(g.find('p1', 'deck', ANIMAL.c4));
  });

  it('"up to 1": may play nothing, all 5 go to the bottom', () => {
    const g = start();
    none(g);
    settleOrder(g);
    expect(ids(g, 'p1', 'characters')).toEqual([]);
    expect(g.zone('p1', 'deck')).toHaveLength(7);
    expect(ids(g, 'p1', 'deck').slice(0, 2)).toEqual([V.c2, V.c1]);
  });

  it('with no {Animal} Character among the 5, nothing can be played', () => {
    const g = start([V.c4, V.c3, V.c2, V.c5, V.c6, V.c1]);
    none(g);
    settleOrder(g);
    expect(ids(g, 'p1', 'characters')).toEqual([]);
  });

  it('the card played is not a hand or trash card: it came from the deck and the Event goes to the trash', () => {
    const g = start();
    pick(g, [g.find('p1', 'deck', ANIMAL.c1)]);
    settleOrder(g);
    expect(ids(g, 'p1', 'trash')).toContain(ID);
    expect(dec(g)?.kind).not.toBe('choose');
  });
});
