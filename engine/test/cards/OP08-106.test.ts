/** OP08-106 Nami. */
import { describe, expect, it } from 'vitest';
import { accept, decline, dec, hand, none, pick, play, trash } from './helpers.ts';
import { canPick, ids, mk, PLAIN_CARD, triggerGame, TRIG_CARD, V } from './helpers-op08g4.ts';

const ID = 'OP08-106';
const start = (hnd: string[], p2: string[] = [V.c5, V.c6]) =>
  mk({ hand: [ID, ...hnd], deck: [V.c2, V.c3, V.c4] }, { characters: p2 });

describe('OP08-106 Nami', () => {
  it('[On Play]: trash 1 card with a [Trigger]: K.O. cost 5 or less; then with 3 or less cards in hand, draw 1', () => {
    const g = start([TRIG_CARD, PLAIN_CARD]);
    play(g, ID);
    accept(g);
    expect(canPick(g, g.find('p1', 'hand', PLAIN_CARD))).toBe(false); // no [Trigger]
    pick(g, [g.find('p1', 'hand', TRIG_CARD)]);
    expect(canPick(g, g.find('p2', 'characters', V.c6))).toBe(false); // cost 6
    pick(g, [g.find('p2', 'characters', V.c5)]);
    expect(ids(g, 'p2', 'characters')).toEqual([V.c6]);
    expect(trash(g, 'p1')).toEqual([TRIG_CARD]);
    expect(hand(g, 'p1')).toEqual([PLAIN_CARD, V.c2]); // drew 1
  });

  it('with 4 cards left in hand after the cost, no card is drawn', () => {
    const g = start([TRIG_CARD, V.c1, V.c2, V.c3, V.c4]);
    play(g, ID);
    accept(g);
    pick(g, [g.find('p1', 'hand', TRIG_CARD)]);
    pick(g, [g.find('p2', 'characters', V.c5)]);
    expect(hand(g, 'p1')).toHaveLength(4);
  });

  it('boundary: exactly 3 cards left in hand draws', () => {
    const g = start([TRIG_CARD, V.c1, V.c2, V.c3]);
    play(g, ID);
    accept(g);
    pick(g, [g.find('p1', 'hand', TRIG_CARD)]);
    none(g);
    expect(hand(g, 'p1')).toHaveLength(4); // 3 left + 1 drawn, even though nobody was K.O.'d
    expect(ids(g, 'p2', 'characters')).toEqual([V.c5, V.c6]);
  });

  it('without a [Trigger] card in hand the cost cannot be paid: only "no" is legal; declining does nothing', () => {
    const g = start([PLAIN_CARD]);
    play(g, ID);
    expect(g.isLegal({ type: 'optional', accept: true, player: 'p1' })).toBe(false);
    decline(g);
    expect(dec(g)?.kind).toBe('main');
    expect(ids(g, 'p2', 'characters')).toEqual([V.c5, V.c6]);
  });

  it('[Trigger]: activates its [On Play] effect (the cost is asked)', () => {
    const g = triggerGame(ID, { hand: [TRIG_CARD], deck: [V.c2, V.c3] }, [V.c5]);
    g.act({ type: 'trigger', activate: true });
    accept(g);
    pick(g, [g.find('p1', 'hand', TRIG_CARD)]);
    pick(g, [g.find('p2', 'characters', V.c5)]);
    expect(ids(g, 'p2', 'characters')).toEqual([V.c7]);
    expect(hand(g, 'p1')).toEqual([V.c2]);
  });
});
