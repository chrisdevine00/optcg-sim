/** ST10-014 Wire. */
import { describe, expect, it } from 'vitest';
import { dec, expectDecision, hand, pick, trash, V, BLUE } from './helpers.ts';
import { plantOpponentEffect } from './helpers-rgl-penel.ts';
import { mk, plantReturnDon, settleDon } from './helpers-st1011g1.ts';
import { PLAIN_PURPLE } from './helpers.ts';

const ID = 'ST10-014';
const returnOne = (g: ReturnType<typeof mk>) => {
  g.act({ type: 'activate', card: g.leader('p1'), ability: 'planted' });
  settleDon(g);
};
const board = () => {
  const g = mk({ characters: [ID], hand: [V.c1], deck: [V.c2, V.c3, V.c4] });
  plantReturnDon(g, PLAIN_PURPLE);
  return g;
};

describe('ST10-014 Wire', () => {
  it('is printed [Blocker]', () => {
    const g = board();
    expect(g.card(g.find('p1', 'characters', ID)).keywords).toContain('Blocker');
  });

  it('[Once Per Turn] when a DON!! is returned to your DON!! deck: draw 1 card and trash 1 card from your hand', () => {
    const g = board();
    returnOne(g);
    expectDecision(g, 'choose', 'p1');
    expect(hand(g, 'p1')).toEqual([V.c1, V.c2]);
    pick(g, [g.find('p1', 'hand', V.c1)]);
    expect(hand(g, 'p1')).toEqual([V.c2]);
    expect(trash(g, 'p1')).toEqual([V.c1]);
  });

  it('QA-ST10 Q12: it is mandatory: no "may", the draw happens and exactly 1 card is trashed (the drawn card may be it)', () => {
    const g = board();
    returnOne(g);
    expect(dec(g)?.kind).toBe('choose');
    expect(dec(g)?.min).toBe(1);
    pick(g, [g.find('p1', 'hand', V.c2)]);
    expect(trash(g, 'p1')).toEqual([V.c2]);
  });

  it('[Once Per Turn]: the second return in the turn does nothing', () => {
    const g = board();
    returnOne(g);
    pick(g, [g.find('p1', 'hand', V.c1)]);
    returnOne(g);
    expect(dec(g)?.kind).toBe('main');
    expect(hand(g, 'p1')).toEqual([V.c2]);
  });

  it("QA-ST10 Q11: it works on the opponent's turn too, with a DON!! returned by the opponent's effect", () => {
    const g = mk(
      { characters: [ID], hand: [BLUE], deck: [V.c2, V.c3], costArea: { active: 3, rested: 0 } },
      {},
      { turn: 4, activePlayer: 'p2' },
    );
    plantOpponentEffect(g, { returnDon: { n: 1, player: 'opponent' } });
    settleDon(g);
    expectDecision(g, 'choose', 'p1');
    pick(g, [g.find('p1', 'hand', BLUE)]);
    expect(hand(g, 'p1')).toEqual([V.c2]);
  });
});
