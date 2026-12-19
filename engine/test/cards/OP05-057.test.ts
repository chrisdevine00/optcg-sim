/** OP05-057 Hound Blaze. */
import { describe, expect, it } from 'vitest';
import {
  at,
  canPick,
  cardsIn,
  damageWithP2,
  hand,
  mk,
  none,
  pick,
  play,
  V,
} from './helpers-op05g2.ts';

const ID = 'OP05-057';

describe('OP05-057 Hound Blaze', () => {
  const setup = () =>
    mk({ hand: [ID], characters: [V.c2, V.c4] }, { characters: [V.c1, V.c3, V.c2] });

  it("[Main]: up to 1 Leader or Character gains +3000 power during this turn; then places up to 1 Character with a cost of 2 or less at the bottom of its owner's deck", () => {
    const g = setup();
    play(g, ID);
    expect(canPick(g, g.leader('p1'))).toBe(true);
    expect(canPick(g, at(g, 'p1', 'characters', V.c4))).toBe(true);
    expect(canPick(g, g.leader('p2'))).toBe(false);
    pick(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(8000);
    expect(canPick(g, at(g, 'p2', 'characters', V.c1))).toBe(true);
    expect(canPick(g, at(g, 'p2', 'characters', V.c3))).toBe(false); // cost 3
    expect(canPick(g, at(g, 'p1', 'characters', V.c4))).toBe(false); // cost 4
    pick(g, [at(g, 'p2', 'characters', V.c2)]);
    const deck = cardsIn(g, 'p2', 'deck');
    expect(deck[deck.length - 1]).toBe(V.c2);
    expect(cardsIn(g, 'p2', 'characters')).toEqual([V.c1, V.c3]);
  });

  it('the +3000 lasts the turn', () => {
    const g = setup();
    play(g, ID);
    pick(g, [at(g, 'p1', 'characters', V.c4)]);
    none(g);
    expect(g.power(at(g, 'p1', 'characters', V.c4))).toBe(9000);
    g.act({ type: 'endTurn' });
    g.act({ type: 'endTurn' });
    expect(g.power(at(g, 'p1', 'characters', V.c4))).toBe(6000);
  });

  it('both "up to 1" steps may be skipped, and the second works without the first', () => {
    const g = setup();
    play(g, ID);
    none(g);
    pick(g, [at(g, 'p1', 'characters', V.c2)]);
    expect(g.power(g.leader('p1'))).toBe(5000);
    const deck = cardsIn(g, 'p1', 'deck');
    expect(deck[deck.length - 1]).toBe(V.c2);
  });

  it("[Trigger]: returns up to 1 Character with a cost of 3 or less to its owner's hand", () => {
    const g = damageWithP2(ID, { characters: [V.c3] }, [V.c7, V.c4, V.c2]);
    g.act({ type: 'trigger', activate: true });
    expect(canPick(g, at(g, 'p2', 'characters', V.c2))).toBe(true);
    expect(canPick(g, at(g, 'p1', 'characters', V.c3))).toBe(true);
    expect(canPick(g, at(g, 'p2', 'characters', V.c4))).toBe(false); // cost 4
    pick(g, [at(g, 'p2', 'characters', V.c2)]);
    expect(hand(g, 'p2')).toEqual([V.c2]);
  });

  it('[Trigger] up to 1: may be skipped', () => {
    const g = damageWithP2(ID, {}, [V.c7, V.c2]);
    g.act({ type: 'trigger', activate: true });
    none(g);
    expect(hand(g, 'p2')).toEqual([]);
  });
});
