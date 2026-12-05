/**
 * Mulligan hands from one exact list (owner, 2026-12-04): `listItems` deals a training deck's own
 * opening hands, the same every time, and each carries the list so its verdict is the list's.
 */
import { describe, expect, it } from 'vitest';
import {
  LIST_HANDS,
  judgeMulligan,
  listItems,
  metaListSets,
  verdictOf,
} from '../src/search/drills/mulligan.ts';
import { cardMap } from './support.ts';

const cards = cardMap();
// The owner's base Franky list (app/src/decks/training.ts), written out: ai/ does not import app/.
const LIST: [number, string][] = [
  [2, 'OP09-069'],
  [4, 'EB02-017'],
  [4, 'ST18-004'],
  [4, 'OP18-061'],
  [3, 'OP18-066'],
  [3, 'OP18-072'],
  [4, 'OP18-034'],
  [2, 'OP18-031'],
  [1, 'EB02-061'],
  [3, 'OP18-118'],
  [4, 'OP09-078'],
  [4, 'OP18-075'],
  [4, 'OP18-076'],
  [4, 'OP18-077'],
  [4, 'OP18-078'],
];
const deck = LIST.flatMap(([n, id]) => Array.from({ length: n }, () => id));
const items = listItems('training:franky-base', 'OP18-021', 'OP18-021-franky', deck);

describe('listItems: hands from one exact list', () => {
  it('deals the same hands every time, the asked number for each seat, all different', () => {
    expect(deck).toHaveLength(50);
    expect(listItems('training:franky-base', 'OP18-021', 'OP18-021-franky', deck)).toEqual(items);
    for (const first of [true, false]) {
      const seat = items.filter((i) => i.first === first);
      expect(seat).toHaveLength(LIST_HANDS);
      expect(new Set(seat.map((i) => [...i.hand].sort().join())).size).toBe(LIST_HANDS);
    }
    expect(new Set(items.map((i) => i.id)).size).toBe(items.length);
  });

  it('every hand is five cards of that list, and the item carries the list', () => {
    for (const i of items) {
      expect(i.hand).toHaveLength(5);
      const left = [...deck];
      for (const id of i.hand) {
        const at = left.indexOf(id);
        expect(at, `${i.id}: ${id}`).toBeGreaterThanOrEqual(0);
        left.splice(at, 1);
      }
      expect(i.deck).toEqual(deck);
      expect(i.archetypeId).toBe('OP18-021-franky');
    }
  });

  it('has hands to keep and hands to redraw, judged by the deck’s own rule', () => {
    const lists = metaListSets();
    const keeps = items.filter((i) => verdictOf(i, cards, lists).keep);
    expect(keeps.length).toBeGreaterThan(0);
    expect(keeps.length).toBeLessThan(items.length);
    const one = keeps[0]!;
    expect(judgeMulligan(one, false, cards, lists)).toBe(true);
    expect(judgeMulligan(one, true, cards, lists)).toBe(false);
  });
});
