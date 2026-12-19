/**
 * EB01-023 Edward Weevil (Character, Blue, cost 4, 6000, {The Seven Warlords of the Sea}).
 *
 * Card text (cards/data): "[On Play] Draw 1 card."
 */
import { describe, expect, it } from 'vitest';
import { C, don, kind, LD, myTurn, playFromHand, side, times } from './helpers-eb01-ind-g1.ts';

const ME = 'EB01-023';
const TOP = C.sunny;

function play(handExtra: string[] = [], deck = [TOP, ...times(10, C.mohji)]) {
  const g = myTurn(
    side(LD.croc, C.gordon, { hand: [ME, ...handExtra], deck, costArea: { active: 6, rested: 0 } }),
    side(LD.kaido, C.mohji, { hand: [C.c3] }),
  );
  playFromHand(g, ME);
  return g;
}

describe('EB01-023 Edward Weevil [On Play]', () => {
  it('draws exactly 1 card: the top card of the deck', () => {
    const g = play();
    expect(g.zone('p1', 'hand').map((c) => c.card)).toEqual([TOP]);
    expect(g.zone('p1', 'deck')).toHaveLength(10);
  });

  it('it is placed on the field and costs 4 DON!!', () => {
    const g = play();
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([ME]);
    expect(don(g, 'p1')).toMatchObject({ active: 2, rested: 4 });
  });

  it('no decision is asked: it is mandatory and automatic', () => {
    const g = play();
    expect(kind(g)).toBe('main');
  });

  it('the opponent does not draw', () => {
    const g = play();
    expect(g.zone('p2', 'hand')).toHaveLength(1);
  });

  it('the card played does not count as the drawn card; other hand cards stay', () => {
    const g = play([C.c3, C.c4]);
    expect(
      g
        .zone('p1', 'hand')
        .map((c) => c.card)
        .sort(),
    ).toEqual([C.c3, C.c4, TOP].sort());
  });

  it('draws again for each Weevil played (two copies, two draws)', () => {
    const g = myTurn(
      side(LD.croc, C.gordon, {
        hand: [ME, ME],
        deck: [TOP, C.mohji, ...times(8, C.gordon)],
        costArea: { active: 8, rested: 0 },
      }),
      side(LD.kaido, C.mohji),
    );
    playFromHand(g, ME);
    playFromHand(g, ME);
    expect(g.zone('p1', 'hand').map((c) => c.card)).toEqual([TOP, C.mohji]);
  });

  it('it is an [On Play]: a Weevil already on the field draws nothing', () => {
    const g = myTurn(
      side(LD.croc, C.gordon, { characters: [ME], hand: [] }),
      side(LD.kaido, C.mohji),
    );
    expect(g.zone('p1', 'hand')).toHaveLength(0);
  });
});
