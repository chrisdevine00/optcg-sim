/** ST38-007 Miss.MerryChristmas(Drophy). */
import { describe, expect, it } from 'vitest';
import { dec, expectDecision, hand, pick, PLAIN_BLUE, times, V } from './helpers.ts';
import { attacked, char, koByBattle, mine } from './helpers-st37.ts';

const ID = 'ST38-007';

describe('ST38-007 Miss.MerryChristmas(Drophy)', () => {
  it('is a [Blocker]', () => {
    const g = attacked({ leader: PLAIN_BLUE, characters: [ID] });
    expect(g.isLegal({ type: 'block', blocker: char(g, 'p1', ID), player: 'p1' })).toBe(true);
  });
  it('[On K.O.] draws 1 with 4 cards in hand, not with 5', () => {
    expect(hand(koByBattle({ leader: PLAIN_BLUE, hand: times(4, V.c1) }, ID), 'p1')).toHaveLength(
      5,
    );
    expect(hand(koByBattle({ leader: PLAIN_BLUE, hand: times(5, V.c1) }, ID), 'p1')).toHaveLength(
      5,
    );
  });
  it("QA: K.O.'d by the ST38-001 Leader with 4 cards in hand, only the Leader draws", () => {
    const g = mine({ leader: 'ST38-001', characters: [ID], hand: times(4, V.c1) });
    g.act({ type: 'activate', card: g.leader('p1'), ability: 'activate' });
    if (dec(g)?.kind === 'choose') pick(g, [char(g, 'p1', ID)]);
    expectDecision(g, 'main', 'p1');
    expect(hand(g, 'p1')).toHaveLength(5);
  });
});
