/** OP06-033 Vander Decken IX. */
import { describe, expect, it } from 'vitest';
import { accept, decline, expectDecision, pick, play, V } from './helpers.ts';
import { canPick, FISH, mk } from './helpers-op06g2.ts';

const ID = 'OP06-033';
const NOAH = 'OP06-041';
const oppBoard = { characters: [{ card: V.c3, rested: true }, V.c2, { card: V.c5, rested: true }] };

describe('OP06-033 Vander Decken IX', () => {
  it('trash a {Fish-Man} card from hand: K.O. up to 1 rested opponent Character', () => {
    const g = mk({ hand: [ID, FISH.c2, V.c1] }, oppBoard);
    play(g, ID);
    accept(g);
    // The cost: only the {Fish-Man} card qualifies.
    pick(g, [g.find('p1', 'hand', FISH.c2)]);
    expect(g.zone('p1', 'trash').map((c) => c.card)).toEqual([FISH.c2]);
    expectDecision(g, 'choose', 'p1');
    // Rested Characters only (the active cost-2 one is not a candidate), any cost.
    expect(canPick(g, g.find('p2', 'characters', V.c2))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c5)]);
    expect(g.zone('p2', 'characters').map((c) => c.card)).toEqual([V.c3, V.c2]);
  });

  it('[The Ark Noah] in hand is also a valid cost', () => {
    const g = mk({ hand: [ID, NOAH, V.c1] }, oppBoard);
    play(g, ID);
    accept(g);
    pick(g, [g.find('p1', 'hand', NOAH)]);
    expect(g.zone('p1', 'trash').map((c) => c.card)).toEqual([NOAH]);
    pick(g, [g.find('p2', 'characters', V.c3)]);
    expect(g.zone('p2', 'characters')).toHaveLength(2);
  });

  it('[The Ark Noah] on your field is a valid cost', () => {
    const g = mk({ hand: [ID, V.c1], stage: NOAH }, oppBoard);
    play(g, ID);
    // Only the Stage can pay (nothing in hand qualifies), so it is the one alternative.
    accept(g);
    expect(g.zone('p1', 'stage')).toHaveLength(0);
    expect(g.zone('p1', 'trash').map((c) => c.card)).toEqual([NOAH]);
    pick(g, [g.find('p2', 'characters', V.c5)]);
    expect(g.zone('p2', 'characters')).toHaveLength(2);
  });

  it("may decline the cost: nothing is trashed and nothing is K.O.'d", () => {
    const g = mk({ hand: [ID, FISH.c2] }, oppBoard);
    play(g, ID);
    decline(g);
    expect(g.zone('p2', 'characters')).toHaveLength(3);
    expect(g.zone('p1', 'trash')).toHaveLength(0);
  });

  it('with nothing to trash the effect is not paid', () => {
    const g = mk({ hand: [ID, V.c1] }, oppBoard);
    play(g, ID);
    // The optional cost is shown as unpayable; only declining is possible.
    expect(g.isLegal({ type: 'optional', accept: true, player: 'p1' })).toBe(false);
    decline(g);
    expectDecision(g, 'main', 'p1');
    expect(g.zone('p2', 'characters')).toHaveLength(3);
  });
});
