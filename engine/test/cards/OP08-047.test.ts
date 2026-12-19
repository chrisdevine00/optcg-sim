/** OP08-047 Jozu. */
import { describe, expect, it } from 'vitest';
import { accept, decline, expectDecision, hand, none, pick, play, V } from './helpers.ts';
import { canPick, ids, mk } from './helpers-op08g1.ts';

const ID = 'OP08-047';
const start = (mine: string[] = [V.c3]) =>
  mk({ hand: [ID], characters: mine }, { characters: [V.c6, V.c7] });

describe('OP08-047 Jozu', () => {
  it('[On Play]: returns 1 of your other Characters to hand, then returns up to 1 Character with cost 6 or less', () => {
    const g = start();
    play(g, ID);
    accept(g);
    // the only other Character is returned as the cost without a question
    expectDecision(g, 'choose', 'p1');
    pick(g, [g.find('p2', 'characters', V.c6)]);
    expect(hand(g, 'p1')).toEqual([V.c3]);
    expect(hand(g, 'p2')).toEqual([V.c6]);
    expect(ids(g, 'p1', 'characters')).toEqual([ID]);
  });

  it('the Character returned as the cost cannot be the target; another of yours and Jozu himself can', () => {
    const g = start([V.c3, V.c5]);
    play(g, ID);
    accept(g);
    pick(g, [g.find('p1', 'characters', V.c3)]);
    expect(canPick(g, g.find('p1', 'characters', V.c5))).toBe(true);
    expect(canPick(g, g.find('p1', 'characters', ID))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c7))).toBe(false); // cost 7
    pick(g, [g.find('p1', 'characters', V.c5)]);
    expect(hand(g, 'p1')).toEqual([V.c3, V.c5]);
  });

  it('the cost cannot be Jozu himself', () => {
    const g = start([V.c3, V.c5]);
    play(g, ID);
    accept(g);
    expect(canPick(g, g.find('p1', 'characters', ID))).toBe(false);
    expect(canPick(g, g.find('p1', 'characters', V.c5))).toBe(true);
  });

  it('"up to 1": the cost stays paid when you return nothing', () => {
    const g = start();
    play(g, ID);
    accept(g);
    none(g);
    expect(hand(g, 'p1')).toEqual([V.c3]);
    expect(g.zone('p2', 'characters')).toHaveLength(2);
  });

  it('declining returns nothing; with no other Character the cost cannot be paid', () => {
    const g = start();
    play(g, ID);
    decline(g);
    expect(ids(g, 'p1', 'characters')).toEqual([V.c3, ID]);
    const h = start([]);
    play(h, ID);
    expect(h.isLegal({ type: 'optional', accept: true, player: 'p1' })).toBe(false);
  });
});
