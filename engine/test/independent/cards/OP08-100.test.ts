/**
 * OP08-100 South Bird (Yellow Character, cost 1, 2000, Counter +1000).
 * "[On Play] Look at 7 cards from the top of your deck and play up to 1 [Upper Yard]. Then, place
 *  the rest at the bottom of your deck in any order."
 * Scenery: OP05-117 Upper Yard (Yellow Stage, cost 1; its own [On Play] looks at 5 cards).
 */
import { describe, expect, it } from 'vitest';
import { play } from '../helpers.ts';
import { chars, deck, drive, fill, kind, mine, offeredCards, V } from './helpers-op08-ind-g4.ts';

const BIRD = 'South';
const SB = 'OP08-100';
const YARD = 'OP05-117';

/** Deck: 7 looked-at cards, with Upper Yard at index `at`, then 8 more. */
function game(at: number | null, extra: Partial<Parameters<typeof mine>[0]> = {}) {
  const top: string[] = [V.c1, V.c2, V.c3, V.c4, V.c5, V.c6, V.c7];
  if (at !== null) top[at] = YARD;
  const rest = [V.gordon, V.gordon, V.gordon, V.gordon, V.gordon, V.gordon, V.gordon, V.gordon];
  const g = mine({ hand: [SB], deck: [...top, ...rest], ...extra });
  play(g, g.find('p1', 'hand', SB));
  return { g, top, rest };
}

describe('OP08-100 South Bird: [On Play] look at 7, play up to 1 [Upper Yard], rest to the bottom', () => {
  it('only [Upper Yard] among the 7 looked-at cards is offered', () => {
    const { g } = game(3);
    expect(kind(g)).toBe('choose');
    expect(offeredCards(g)).toEqual([YARD]);
  });

  it('plays Upper Yard onto the field (Stage area)', () => {
    const { g } = game(3);
    drive(g, 'p1', { want: [g.find('p1', 'deck', YARD)] });
    expect(g.zone('p1', 'stage').map((c) => c.card)).toEqual([YARD]);
  });

  it('Upper Yard in the 7th card is still within the looked-at cards', () => {
    const { g } = game(6);
    expect(offeredCards(g)).toEqual([YARD]);
  });

  it('Upper Yard as the 8th card (not looked at) cannot be played: it stays in the deck, now on top', () => {
    const seven = [V.c1, V.c2, V.c3, V.c4, V.c5, V.c6, V.c7];
    const g = mine({ hand: [SB], deck: [...seven, YARD, ...fill(V.gordon, 7)] });
    play(g, g.find('p1', 'hand', SB));
    expect(offeredCards(g)).not.toContain(YARD);
    drive(g, 'p1');
    expect(g.zone('p1', 'stage')).toHaveLength(0);
    expect(deck(g)).toHaveLength(15);
    expect(deck(g)[0]).toBe(YARD);
  });

  it('"up to 1": may play nothing; the 7 looked-at cards go to the bottom and the deck still has 15', () => {
    const { g, top } = game(3);
    drive(g, 'p1');
    expect(g.zone('p1', 'stage')).toHaveLength(0);
    expect(deck(g)).toHaveLength(15);
    expect(deck(g).slice(0, 8)).toEqual(fill(V.gordon, 8));
    expect([...deck(g).slice(8)].sort()).toEqual([...top].sort());
  });

  it('after playing it, the other 6 looked-at cards go to the bottom: 14 cards left in the deck, none lost', () => {
    const { g, top } = game(3);
    drive(g, 'p1', { want: [g.find('p1', 'deck', YARD)] });
    expect(deck(g)).toHaveLength(14);
    const others = top.filter((c) => c !== YARD);
    for (const c of others) expect(deck(g)).toContain(c);
  });

  it('Upper Yard is played, not added to hand: the hand stays empty', () => {
    const { g } = game(3);
    drive(g, 'p1', { want: [g.find('p1', 'deck', YARD)] });
    expect(g.zone('p1', 'hand')).toHaveLength(0);
  });

  it('South Bird stays on the field', () => {
    const { g } = game(3);
    drive(g, 'p1');
    expect(chars(g)).toEqual([SB]);
    void BIRD;
  });
});
