/**
 * OP06-047 Charlotte Pudding (Blue Character, cost 4, 4000, Counter +1000, {Big Mom Pirates}).
 * Text: "[On Play] Your opponent returns all cards in their hand to their deck and shuffles their deck.
 * Then, your opponent draws 5 cards."
 * Hidden information: the cards that go from the opponent's hand into their deck are not revealed.
 */
import { describe, expect, it } from 'vitest';
import { projectEvents } from '@optcg/engine';
import { act, C, drive, mine, n, seenBy, zone } from './helpers-op06-ind-g5.ts';

const PUD = 'OP06-047';
// Distinct, easy to spot ids for the opponent's hand; none of them is anywhere else in the game.
const H = ['OP05-044', 'OP02-007', 'OP02-020']; // John Giant, Thatch, LittleOars Jr.
const DECK2 = ['OP01-010', 'OP01-012', 'OP01-023', 'OP01-018', 'OP02-006', 'OP04-007', 'ST01-008'];

function play(g: ReturnType<typeof mine>) {
  const from = g.events.length;
  act(g, { type: 'playCard', card: g.find('p1', 'hand', PUD) });
  drive(g, 'p1');
  return from;
}

const sortedAll = (g: ReturnType<typeof mine>) =>
  [...zone(g, 'p2', 'hand'), ...zone(g, 'p2', 'deck')].sort();

describe('OP06-047 Charlotte Pudding: the opponent shuffles their hand into their deck and draws 5', () => {
  it('the opponent ends with exactly 5 cards in hand and (deck + hand - 5) in the deck', () => {
    const g = mine({ hand: [PUD] }, { hand: H, deck: DECK2 });
    play(g);
    expect(n(g, 'p2', 'hand')).toBe(5);
    expect(n(g, 'p2', 'deck')).toBe(DECK2.length + H.length - 5);
  });

  it('no card is lost or invented: hand + deck of the opponent are the same cards as before', () => {
    const g = mine({ hand: [PUD] }, { hand: H, deck: DECK2 });
    const before = [...H, ...DECK2].sort();
    play(g);
    expect(sortedAll(g)).toEqual(before);
  });

  it('works with a big hand: 7 cards go in, 5 come out', () => {
    const big = [...H, 'OP01-010', 'OP01-012', 'OP01-023', 'OP01-018'];
    const g = mine({ hand: [PUD] }, { hand: big, deck: DECK2 });
    play(g);
    expect(n(g, 'p2', 'hand')).toBe(5);
    expect(n(g, 'p2', 'deck')).toBe(DECK2.length + big.length - 5);
  });

  it('with an empty hand the opponent still draws 5 cards', () => {
    const g = mine({ hand: [PUD] }, { hand: [], deck: DECK2 });
    play(g);
    expect(n(g, 'p2', 'hand')).toBe(5);
    expect(n(g, 'p2', 'deck')).toBe(DECK2.length - 5);
  });

  it('our own hand and deck are untouched', () => {
    const g = mine({ hand: [PUD, C.c3, C.c4], deck: [C.c1, C.c2, C.c5] }, { hand: H, deck: DECK2 });
    play(g);
    expect(zone(g, 'p1', 'hand')).toEqual([C.c3, C.c4]);
    expect(zone(g, 'p1', 'deck')).toEqual([C.c1, C.c2, C.c5]);
  });

  it('the opponent board, Life and trash are untouched', () => {
    const g = mine(
      { hand: [PUD] },
      { hand: H, deck: DECK2, characters: [C.c2], trash: [C.c3], life: [C.c4, C.c5] },
    );
    play(g);
    expect(zone(g, 'p2', 'characters')).toEqual([C.c2]);
    expect(zone(g, 'p2', 'trash')).toEqual([C.c3]);
    expect(zone(g, 'p2', 'life')).toEqual([C.c4, C.c5]);
  });

  it('the opponent hand is shown to nobody: the controller sees no ids in the opponent view before or after', () => {
    const g = mine({ hand: [PUD] }, { hand: H, deck: DECK2 });
    const from = play(g);
    const seen = seenBy(g, 'p1', from);
    for (const id of H) expect(seen).not.toContain(`"${id}"`);
    for (const id of DECK2) expect(seen).not.toContain(`"${id}"`);
  });

  it('the projected events to the controller are not empty (Pudding is played) yet name none of the returned cards', () => {
    const g = mine({ hand: [PUD] }, { hand: H, deck: DECK2 });
    const from = play(g);
    const events = JSON.stringify(projectEvents(g.events.slice(from), 'p1'));
    expect(events).toContain(PUD);
    for (const id of [...H, ...DECK2]) expect(events).not.toContain(id);
  });

  it('the move into the deck is not a reveal (no card is flagged revealed) and the deck is shuffled', () => {
    const g = mine({ hand: [PUD] }, { hand: H, deck: DECK2 });
    const from = play(g);
    const evs = g.events.slice(from) as unknown as Record<string, unknown>[];
    const moves = evs.filter(
      (e) => e.type === 'CardMoved' && e.owner === 'p2' && e.from === 'hand' && e.to === 'deck',
    );
    expect(moves).toHaveLength(H.length);
    for (const m of moves) expect(m.revealed).not.toBe(true);
    expect(evs.some((e) => e.type === 'Shuffled' && e.player === 'p2')).toBe(true);
  });

  it('the controller never sees the drawn cards either (the draw is hidden from them)', () => {
    const g = mine({ hand: [PUD] }, { hand: H, deck: DECK2 });
    const from = play(g);
    const mine1 = JSON.stringify(projectEvents(g.events.slice(from), 'p1'));
    const draws = (JSON.parse(mine1) as { reason?: string; card?: string }[]).filter(
      (e) => e.reason === 'draw',
    );
    expect(draws).toHaveLength(5);
    for (const d of draws) expect(d.card).toBeUndefined();
  });

  it("the opponent's own deck stays hidden to them too after the shuffle (no deck card ids in their view)", () => {
    const g = mine({ hand: [PUD] }, { hand: H, deck: DECK2 });
    play(g);
    const view = JSON.parse(seenBy(g, 'p2', 0))[0] as { players?: unknown };
    const deckIds = new Set(zone(g, 'p2', 'deck'));
    const text = JSON.stringify(view);
    for (const id of deckIds) {
      // an id may legitimately appear because it is also in their (drawn) hand: skip those
      if (zone(g, 'p2', 'hand').includes(id)) continue;
      expect(text).not.toContain(`"${id}"`);
    }
  });
});
