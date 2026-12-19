/** OP05-088 Mansherry: [Activate: Main] (1), rest this, place 2 trash cards at the deck bottom: add a black Character cost 3 to 5 from the trash. */
import { describe, expect, it } from 'vitest';
import { hand, none, pick, trash, V } from './helpers.ts';
import { activate, canPick, mk, offeredAb, settle } from './helpers-a09g1.ts';

const ID = 'OP05-088';
const B2 = 'OP03-084';
const B3 = 'OP03-087';
const B4 = 'OP03-082';
const B5 = 'OP03-085';
const B6 = 'EB01-041';
const FILL1 = 'OP02-097';
const FILL2 = 'ST06-003';

const start = (trashCards: string[], don = { active: 3, rested: 0 }) =>
  mk({ characters: [ID], trash: trashCards, costArea: don }, { characters: [V.c1] });

describe('OP05-088 Mansherry', () => {
  it('pays 1 DON!!, rests itself and 2 trash cards to the deck bottom, then adds a black Character cost 3 to 5 to the hand', () => {
    const g = start([B4, FILL1, FILL2]);
    activate(g, g.find('p1', 'characters', ID), 'activate');
    pick(g, [g.find('p1', 'trash', FILL1), g.find('p1', 'trash', FILL2)]);
    settle(g);
    pick(g, [g.find('p1', 'trash', B4)]);
    expect(hand(g, 'p1')).toContain(B4);
    expect(g.card(g.find('p1', 'characters', ID)).rested).toBe(true);
    expect(trash(g, 'p1')).toEqual([]);
    expect(
      g
        .zone('p1', 'deck')
        .slice(-2)
        .map((c) => c.card)
        .sort(),
    ).toEqual([FILL1, FILL2].sort());
  });

  it('only black Characters with cost 3 to 5 are candidates (not 2, not 6, not a non-black one)', () => {
    const g = start([B2, B3, B5, B6, V.c4, FILL1, FILL2]);
    activate(g, g.find('p1', 'characters', ID), 'activate');
    pick(g, [g.find('p1', 'trash', FILL1), g.find('p1', 'trash', FILL2)]);
    settle(g);
    expect(canPick(g, g.find('p1', 'trash', B3))).toBe(true);
    expect(canPick(g, g.find('p1', 'trash', B5))).toBe(true);
    expect(canPick(g, g.find('p1', 'trash', B2))).toBe(false);
    expect(canPick(g, g.find('p1', 'trash', B6))).toBe(false);
    expect(canPick(g, g.find('p1', 'trash', V.c4))).toBe(false);
  });

  it('"up to 1": the cost stays paid when nothing is added', () => {
    const g = start([B4, FILL1, FILL2]);
    activate(g, g.find('p1', 'characters', ID), 'activate');
    pick(g, [g.find('p1', 'trash', FILL1), g.find('p1', 'trash', FILL2)]);
    settle(g);
    none(g);
    expect(hand(g, 'p1')).not.toContain(B4);
    expect(trash(g, 'p1')).toEqual([B4]);
    expect(g.card(g.find('p1', 'characters', ID)).rested).toBe(true);
  });

  it('is not offered with fewer than 2 cards in the trash', () => {
    const g = start([B4]);
    expect(offeredAb(g, g.find('p1', 'characters', ID), 'activate')).toBe(false);
  });

  it('is not offered with no active DON!! to rest', () => {
    const g = start([B4, FILL1, FILL2], { active: 0, rested: 3 });
    expect(offeredAb(g, g.find('p1', 'characters', ID), 'activate')).toBe(false);
  });
});
