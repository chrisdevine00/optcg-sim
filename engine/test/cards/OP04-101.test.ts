/** OP04-101 Carmel. */
import { describe, expect, it } from 'vitest';
import { hand, pick, play, V } from './helpers.ts';
import { canPick, mk } from './helpers-a09g1.ts';
import { cardsOf, trigGame } from './helpers-a10g4.ts';

const ID = 'OP04-101';

describe('OP04-101 Carmel', () => {
  it('[Your Turn] [On Play]: draws 1 card when played on your turn', () => {
    const g = mk({ hand: [ID], deck: [V.c5, V.c2] });
    play(g, ID);
    expect(hand(g, 'p1')).toEqual([V.c5]);
  });

  it('must not draw when played on the opponent turn (by its [Trigger])', () => {
    const g = trigGame(ID, { hand: [], deck: [V.c5] }, [V.c1]);
    g.act({ type: 'trigger', activate: true });
    expect(cardsOf(g, 'p1', 'characters')).toEqual([ID]);
    expect(hand(g, 'p1')).toEqual([]);
  });

  it('[Trigger]: plays this card, then K.O.s up to 1 opposing Character with cost 2 or less', () => {
    const g = trigGame(ID, {}, [V.c1, V.c2, V.c3]);
    g.act({ type: 'trigger', activate: true });
    expect(cardsOf(g, 'p1', 'characters')).toEqual([ID]);
    expect(canPick(g, g.find('p2', 'characters', V.c3))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c2)]);
    expect(cardsOf(g, 'p2', 'characters')).not.toContain(V.c2);
    expect(cardsOf(g, 'p2', 'trash')).toContain(V.c2);
    expect(cardsOf(g, 'p2', 'characters')).toContain(V.c3);
  });

  it('declining the [Trigger] adds it to the hand with no K.O.', () => {
    const g = trigGame(ID, {}, [V.c1]);
    g.act({ type: 'trigger', activate: false });
    expect(hand(g, 'p1')).toEqual([ID]);
    expect(cardsOf(g, 'p2', 'characters')).toContain(V.c1);
  });
});
