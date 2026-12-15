/** ST38-005 Miss Doublefinger(Zala). */
import { describe, expect, it } from 'vitest';
import { BLUE, expectDecision, hand, option, pick, PLAIN_BLUE, play, trash, V } from './helpers.ts';
import { attacked, char, CHOPPER, koByBattle, mine, orderAll } from './helpers-st37.ts';

const ID = 'ST38-005';

describe('ST38-005 Miss Doublefinger(Zala)', () => {
  const DECK = [V.c1, V.c2, V.c3, BLUE, BLUE];
  const finish = (g: ReturnType<typeof mine>, where: 'top' | 'bottom') => {
    const d = expectDecision(g, 'choose', 'p1');
    // QA: one choice, all to the top or all to the bottom.
    expect(d.options!.map((o) => o.id).sort()).toEqual(['bottom', 'top']);
    option(g, where);
    orderAll(g);
  };
  it('is a [Blocker]', () => {
    const g = attacked({ leader: PLAIN_BLUE, characters: [ID] });
    expect(g.isLegal({ type: 'block', blocker: char(g, 'p1', ID), player: 'p1' })).toBe(true);
  });
  it('[On Play] looks at 3, puts them all at the bottom, then draws 1 and trashes 1', () => {
    const g = mine({ leader: PLAIN_BLUE, hand: [ID, CHOPPER], deck: DECK });
    play(g, ID);
    finish(g, 'bottom');
    expect(hand(g, 'p1').sort()).toEqual([BLUE, CHOPPER].sort());
    pick(g, [g.find('p1', 'hand', CHOPPER)]);
    expect(trash(g, 'p1')).toEqual([CHOPPER]);
    const left = g.zone('p1', 'deck').map((c) => c.card);
    expect(left[0]).toBe(BLUE);
    expect(left.slice(1).sort()).toEqual([V.c1, V.c2, V.c3].sort());
  });
  it('[On K.O.] does the same; kept on top, one of the 3 is drawn', () => {
    const g = koByBattle({ leader: PLAIN_BLUE, deck: DECK }, ID);
    finish(g, 'top');
    expect(g.zone('p1', 'deck')).toHaveLength(4);
    expect(DECK.slice(0, 3)).toContain(
      [...hand(g, 'p1'), ...trash(g, 'p1').filter((c) => c !== ID)][0],
    );
  });
});
