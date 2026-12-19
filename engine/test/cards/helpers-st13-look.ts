/** Shared look-at-5 tests of ST13-013 Monkey.D.Garp [On Play] and ST13-019 The Three Brothers' Bond [Main]. */
import { describe, expect, it } from 'vitest';
import {
  BLUE,
  canPick,
  expectDecision,
  finishOrder,
  hand,
  idsOf,
  mk,
  none,
  pick,
  times,
  V,
} from './helpers-a09g4.ts';

const SABO5 = 'OP09-027'; // [Sabo], cost 5
const ACE2 = 'ST13-010'; // [Portgas.D.Ace], cost 2
const LUFFY3 = 'ST08-011'; // [Monkey.D.Luffy], cost 3
const LUFFY10 = 'P-041'; // [Monkey.D.Luffy], cost 10
// Top 5: Sabo 5, Luffy 10, a non-matching card, Ace 2, Luffy 3; then filler.
const top5 = [SABO5, LUFFY10, V.c1, ACE2, LUFFY3];
const deckOf = (extra: string[] = []) => [...top5, ...extra, ...times(5, BLUE)];

/** The shared [Main]/[On Play]: look at 5, reveal up to 1 of the three names with a cost of 5 or less. */
export function lookTests(begin: (deck: string[]) => ReturnType<typeof mk>, name: string): void {
  describe(`${name}: look at 5`, () => {
    it('takes 1 of the three names with a cost of 5 or less into your hand; the rest go to the bottom', () => {
      const g = begin(deckOf());
      expectDecision(g, 'choose', 'p1');
      expect(canPick(g, g.find('p1', 'deck', SABO5))).toBe(true);
      expect(canPick(g, g.find('p1', 'deck', ACE2))).toBe(true);
      expect(canPick(g, g.find('p1', 'deck', LUFFY3))).toBe(true);
      pick(g, [g.find('p1', 'deck', ACE2)]);
      finishOrder(g);
      expect(hand(g, 'p1')).toContain(ACE2);
      expect(g.eventsOfType('CardRevealed').length).toBeGreaterThan(0);
      const deck = idsOf(g, 'p1', 'deck');
      expect(deck.slice(0, 5)).toEqual(times(5, BLUE));
      expect(deck.slice(5).sort()).toEqual([SABO5, LUFFY10, V.c1, LUFFY3].sort());
    });

    it('a cost over 5 and a card with another name are not offered', () => {
      const g = begin(deckOf());
      expect(canPick(g, g.find('p1', 'deck', LUFFY10))).toBe(false);
      expect(canPick(g, g.find('p1', 'deck', V.c1))).toBe(false);
    });

    it('only the top 5 are looked at: a matching card in 6th place is not offered', () => {
      const g = begin([
        ...top5.map((c) => (c === SABO5 || c === ACE2 || c === LUFFY3 ? V.c2 : c)),
        ACE2,
        ...times(4, BLUE),
      ]);
      expectDecision(g, 'choose', 'p1');
      expect(canPick(g, g.find('p1', 'deck', ACE2))).toBe(false);
    });

    it('"up to 1": may take nothing; all 5 go to the bottom', () => {
      const g = begin(deckOf());
      none(g);
      finishOrder(g);
      expect(hand(g, 'p1')).not.toContain(SABO5);
      expect(idsOf(g, 'p1', 'deck').slice(5).sort()).toEqual([...top5].sort());
    });
  });
}
