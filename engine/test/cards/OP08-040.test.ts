/** OP08-040 Atmos. */
import { describe, expect, it } from 'vitest';
import { accept, decline, hand, none, pick, play, V } from './helpers.ts';
import { canPick, ids, L, mk, WB } from './helpers-op08g1.ts';

const ID = 'OP08-040';
const start = (leader: string, handCards: string[] = [ID, WB.c3, WB.c4, WB.c5, V.c1]) =>
  mk({ leader, hand: handCards }, { characters: [V.c4, V.c5, V.c2] });

describe('OP08-040 Atmos', () => {
  it('[On Play]: reveals 2 {Whitebeard Pirates} cards; with a {Whitebeard Pirates} Leader, returns an opposing Character with cost 4 or less', () => {
    const g = start(L.whitebeard);
    play(g, ID);
    accept(g);
    expect(canPick(g, g.find('p1', 'hand', V.c1))).toBe(false);
    pick(g, [g.find('p1', 'hand', WB.c3), g.find('p1', 'hand', WB.c4)]);
    expect(canPick(g, g.find('p2', 'characters', V.c5))).toBe(false); // cost 5
    pick(g, [g.find('p2', 'characters', V.c4)]);
    expect(hand(g, 'p2')).toEqual([V.c4]);
    expect(ids(g, 'p2', 'characters')).toEqual([V.c5, V.c2]);
    expect(hand(g, 'p1')).toHaveLength(4); // revealed cards stay in hand
  });

  it('QA-OP08 Q8: with another Leader the reveal is still paid but nothing is returned', () => {
    const g = start('ST01-001');
    play(g, ID);
    accept(g);
    pick(g, [g.find('p1', 'hand', WB.c3), g.find('p1', 'hand', WB.c4)]);
    expect(g.zone('p2', 'characters')).toHaveLength(3);
    expect(hand(g, 'p2')).toEqual([]);
  });

  it('"up to 1": may return nothing', () => {
    const g = start(L.whitebeard);
    play(g, ID);
    accept(g);
    pick(g, [g.find('p1', 'hand', WB.c3), g.find('p1', 'hand', WB.c4)]);
    none(g);
    expect(g.zone('p2', 'characters')).toHaveLength(3);
  });

  it('declining the optional reveal does nothing', () => {
    const g = start(L.whitebeard);
    play(g, ID);
    decline(g);
    expect(g.zone('p2', 'characters')).toHaveLength(3);
  });

  it('cannot be paid with fewer than 2 {Whitebeard Pirates} cards in hand', () => {
    const g = start(L.whitebeard, [ID, WB.c3, V.c1]);
    play(g, ID);
    expect(g.isLegal({ type: 'optional', accept: true, player: 'p1' })).toBe(false);
    decline(g);
    expect(g.zone('p2', 'characters')).toHaveLength(3);
  });
});
