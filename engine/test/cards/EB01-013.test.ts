/** EB01-013 Kouzuki Hiyori. */
import { describe, expect, it } from 'vitest';
import { hand, none, pick, V } from './helpers.ts';
import { activate, ids, mk, offeredPicks, WANO } from './helpers-eb01g1.ts';

const ID = 'EB01-013';
const A = 'play';

describe('EB01-013 Kouzuki Hiyori', () => {
  const start = (h: string[]) => mk({ characters: [ID], hand: h, deck: [V.c2, V.c3] });

  it('[Activate: Main]: trashes herself, plays a {Land of Wano} Character cost 5 or less from hand, then draws 1', () => {
    const g = start([WANO.c5, V.c1, WANO.c2]);
    activate(g, g.find('p1', 'characters', ID), A);
    expect(offeredPicks(g).sort()).toEqual(
      [g.find('p1', 'hand', WANO.c5), g.find('p1', 'hand', WANO.c2)].sort(),
    );
    pick(g, [g.find('p1', 'hand', WANO.c5)]);
    expect(ids(g, 'p1', 'trash')).toEqual([ID]);
    expect(ids(g, 'p1', 'characters')).toEqual([WANO.c5]);
    expect(hand(g, 'p1')).toEqual([V.c1, WANO.c2, V.c2]);
  });

  it('boundary: cost 6 {Land of Wano} (OP01-110) is not offered, and another [Kouzuki Hiyori] is excluded', () => {
    const g = start([V.c6, ID]);
    activate(g, g.find('p1', 'characters', ID), A);
    expect(offeredPicks(g)).toEqual([]);
    none(g); // the "up to 1" is asked at max 0 (no prompt depends on the hand)
    expect(hand(g, 'p1')).toEqual([V.c6, ID, V.c2]);
  });

  it('"up to 1" then "Then, draw 1": the draw happens even when nothing is played', () => {
    const g = start([WANO.c2]);
    activate(g, g.find('p1', 'characters', ID), A);
    none(g);
    expect(ids(g, 'p1', 'characters')).toEqual([]);
    expect(hand(g, 'p1')).toEqual([WANO.c2, V.c2]);
  });

  it('the Character is played from hand only (nothing is taken from the trash or deck)', () => {
    const g = mk({ characters: [ID], hand: [], trash: [WANO.c2], deck: [V.c2] });
    activate(g, g.find('p1', 'characters', ID), A);
    none(g);
    expect(ids(g, 'p1', 'characters')).toEqual([]);
    expect(hand(g, 'p1')).toEqual([V.c2]);
  });
});
