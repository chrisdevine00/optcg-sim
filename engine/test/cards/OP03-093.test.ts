/** OP03-093 Wanze. */
import { describe, expect, it } from 'vitest';
import { accept, decline, expectDecision, none, pick, play, trash } from './helpers.ts';
import { canPick, CP_LEADER, gone, mk, OTHER_LEADER, V } from './helpers-op03g4.ts';

const ID = 'OP03-093';
const start = (leader = CP_LEADER) =>
  mk({ leader, hand: [ID, V.c1, V.c2] }, { characters: [V.c1, V.c2] });

describe('OP03-093 Wanze', () => {
  it('[On Play] trash 1 card from your hand: with a "CP" Leader K.O.s up to 1 opponent Character with a cost of 1 or less', () => {
    const g = start();
    play(g, ID);
    accept(g);
    pick(g, [g.find('p1', 'hand', V.c2)]);
    expect(trash(g, 'p1')).toEqual([V.c2]);
    expect(canPick(g, g.find('p2', 'characters', V.c1))).toBe(true); // cost 1: the boundary
    expect(canPick(g, g.find('p2', 'characters', V.c2))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c1)]);
    expect(gone(g, V.c1)).toBe(true);
    expect(gone(g, V.c2)).toBe(false);
  });

  it('the Leader check is an effect condition: with another Leader the card is trashed and nothing is K.O.\'d', () => {
    const g = start(OTHER_LEADER);
    play(g, ID);
    accept(g);
    pick(g, [g.find('p1', 'hand', V.c2)]);
    expect(trash(g, 'p1')).toEqual([V.c2]);
    expectDecision(g, 'main', 'p1');
    expect(g.zone('p2', 'characters')).toHaveLength(2);
  });

  it('"You may": declining trashes nothing and K.O.s nothing', () => {
    const g = start();
    play(g, ID);
    decline(g);
    expect(trash(g, 'p1')).toEqual([]);
    expect(g.zone('p2', 'characters')).toHaveLength(2);
  });

  it('with no other card in hand the cost cannot be paid', () => {
    const g = mk({ leader: CP_LEADER, hand: [ID] }, { characters: [V.c1] });
    play(g, ID);
    expect(g.legal().some((a) => a.type === 'optional' && a.accept)).toBe(false);
    expect(g.zone('p2', 'characters')).toHaveLength(1);
  });

  it('"up to 1": the card stays trashed when no Character is K.O.\'d', () => {
    const g = start();
    play(g, ID);
    accept(g);
    pick(g, [g.find('p1', 'hand', V.c2)]);
    none(g);
    expect(trash(g, 'p1')).toEqual([V.c2]);
    expect(g.zone('p2', 'characters')).toHaveLength(2);
  });
});
