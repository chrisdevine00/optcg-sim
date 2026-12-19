/**
 * OP06-090 Dr. Hogback (Black Character, cost 4, 5000, {Thriller Bark Pirates}).
 * Text: "[On Play] You may return 2 cards from your trash to the bottom of your deck in any order:
 * Add up to 1 "Thriller Bark Pirates" type card other than [Dr. Hogback] from your trash to your hand."
 * Rules: "You may A: B" - A is a cost paid first; B uses the trash as it is after paying. "up to 1" may be 0.
 */
import { describe, expect, it } from 'vitest';
import { act } from '../helpers.ts';
import {
  C,
  mine,
  zone,
  n,
  drive,
  offeredIds,
  choose,
  accept,
  settleOrder,
  kind,
} from './helpers-op06-ind-g4.ts';

const HOG = 'OP06-090';

function game(trash: string[], hand: string[] = [HOG]) {
  return mine({ hand, trash, deck: [C.c1, C.c2, C.c3] });
}
function play(g: ReturnType<typeof game>) {
  act(g, { type: 'playCard', card: g.find('p1', 'hand', HOG) });
}

describe('OP06-090 Dr. Hogback: return 2 from trash, add a Thriller Bark Pirates card to hand', () => {
  it('happy path: pay with 2 cards, take Lola; the 2 go to the bottom of the deck', () => {
    const g = game([C.lola, C.c1, C.c2]);
    play(g);
    const lola = g.find('p1', 'trash', C.lola);
    // cost cards: the two vanilla cards (Lola is kept in the trash for the second half)
    drive(g, 'p1', {
      cost: [g.find('p1', 'trash', C.c1), g.find('p1', 'trash', C.c2)],
      picks: [[lola]],
    });
    expect(zone(g, 'p1', 'hand')).toEqual([C.lola]);
    expect(zone(g, 'p1', 'trash')).toEqual([]);
    expect(zone(g, 'p1', 'deck')).toHaveLength(5);
    expect(zone(g, 'p1', 'deck').slice(3).sort()).toEqual([C.c1, C.c2].sort());
    expect(zone(g, 'p1', 'deck').slice(0, 3)).toEqual([C.c1, C.c2, C.c3]);
  });

  it('declining the cost: nothing is returned, nothing is added', () => {
    const g = game([C.lola, C.c1, C.c2]);
    play(g);
    drive(g, 'p1', { use: [false] });
    expect(zone(g, 'p1', 'hand')).toEqual([]);
    expect(n(g, 'p1', 'trash')).toBe(3);
    expect(n(g, 'p1', 'deck')).toBe(3);
  });

  it('with fewer than 2 cards in the trash the cost cannot be paid', () => {
    const g = game([C.lola]);
    play(g);
    drive(g, 'p1');
    expect(zone(g, 'p1', 'hand')).toEqual([]);
    expect(zone(g, 'p1', 'trash')).toEqual([C.lola]);
    expect(n(g, 'p1', 'deck')).toBe(3);
  });

  it('only {Thriller Bark Pirates} cards are offered, never Dr. Hogback by name (either card)', () => {
    const h = game([C.hogback2, C.lola, C.c1, C.c2, C.tbp1]);
    play(h);
    accept(h);
    choose(h, [h.find('p1', 'trash', C.c1), h.find('p1', 'trash', C.c2)]);
    settleOrder(h, 'p1');
    expect(offeredIds(h)).toEqual([C.lola, C.tbp1].sort());
  });

  it('"up to 1": may take nothing, but the cost is already paid', () => {
    const g = game([C.lola, C.c1, C.c2]);
    play(g);
    drive(g, 'p1', {
      cost: [g.find('p1', 'trash', C.c1), g.find('p1', 'trash', C.c2)],
      picks: [[]],
    });
    expect(zone(g, 'p1', 'hand')).toEqual([]);
    expect(zone(g, 'p1', 'trash')).toEqual([C.lola]);
    expect(n(g, 'p1', 'deck')).toBe(5);
  });

  it('cards that are not {Thriller Bark Pirates} cannot be taken: with none in the trash the cost is paid and nothing is added', () => {
    const g = game([C.c1, C.c2, C.c3]);
    play(g);
    drive(g, 'p1', { cost: [g.find('p1', 'trash', C.c1), g.find('p1', 'trash', C.c2)] });
    expect(zone(g, 'p1', 'hand')).toEqual([]);
    expect(n(g, 'p1', 'deck')).toBe(5);
  });

  it("the opponent's trash is never used", () => {
    const g = mine({ hand: [HOG], trash: [C.c1, C.c2], deck: [C.c3] }, { trash: [C.lola, C.c4] });
    play(g);
    drive(g, 'p1', { cost: [g.find('p1', 'trash', C.c1), g.find('p1', 'trash', C.c2)] });
    expect(zone(g, 'p1', 'hand')).toEqual([]);
    expect(zone(g, 'p2', 'trash').sort()).toEqual([C.lola, C.c4].sort());
  });

  it('Dr. Hogback stays on the field and the Event of playing it does not need a target', () => {
    const g = game([C.lola, C.c1, C.c2]);
    play(g);
    drive(g, 'p1', { use: [false] });
    expect(zone(g, 'p1', 'characters')).toEqual([HOG]);
  });

  it('"in any order": the player is asked the order and both cards are offered as first', () => {
    const g = game([C.lola, C.c1, C.c2]);
    play(g);
    accept(g);
    choose(g, [g.find('p1', 'trash', C.c1), g.find('p1', 'trash', C.c2)]);
    expect(kind(g)).toBe('order');
    const firsts = g
      .legal()
      .flatMap((a) => (a.type === 'order' ? [g.card(a.first).card] : []))
      .sort();
    expect(firsts).toEqual([C.c1, C.c2].sort());
  });
});
