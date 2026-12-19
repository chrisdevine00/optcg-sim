/** P-055 Monkey.D.Luffy. */
import { describe, expect, it } from 'vitest';
import {
  accept,
  BLUE,
  dec,
  decline,
  expectDecision,
  game,
  hand,
  PLAIN_BLUE,
  pick,
  play,
  PURPLE,
  trash,
  V,
} from './helpers.ts';
import { canPick } from './helpers-w5c1.ts';

const ID = 'P-055';

describe("P-055 Monkey.D.Luffy: [On Play] you may trash 2 cards from hand: your opponent places 1 of their Characters at the bottom of the owner's deck", () => {
  const start = (oppChars: string[] = [V.c3, V.c6], handCards: string[] = [BLUE, PURPLE, V.c1]) =>
    game(
      {
        leader: PLAIN_BLUE,
        hand: [ID, ...handCards],
        characters: [V.c2],
        costArea: { active: 4, rested: 0 },
      },
      { leader: PLAIN_BLUE, characters: oppChars, deck: [V.c1, V.c1] },
    );

  it('trashes 2, then the OPPONENT chooses which of their Characters goes to the bottom of their deck (QA-PROMO P-055 Q25)', () => {
    const g = start();
    play(g, ID);
    accept(g);
    pick(g, [g.find('p1', 'hand', BLUE), g.find('p1', 'hand', PURPLE)]);
    expect(trash(g, 'p1').sort()).toEqual([BLUE, PURPLE].sort());
    // The opponent chooses their own Character; the active player does not.
    const d = expectDecision(g, 'choose', 'p2');
    expect(d.min).toBe(1);
    expect(canPick(g, g.find('p2', 'characters', V.c3))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c6))).toBe(true);
    pick(g, [g.find('p2', 'characters', V.c6)]);
    expect(g.zone('p2', 'characters').map((c) => c.card)).toEqual([V.c3]);
    expect(g.zone('p2', 'deck').map((c) => c.card)).toEqual([V.c1, V.c1, V.c6]);
    expect(hand(g, 'p2')).toHaveLength(0);
  });

  it('the cost may be paid when the opponent has no Character: nothing is placed (QA-PROMO P-055 Q26)', () => {
    const g = start([]);
    play(g, ID);
    accept(g);
    pick(g, [g.find('p1', 'hand', BLUE), g.find('p1', 'hand', PURPLE)]);
    expect(trash(g, 'p1')).toHaveLength(2);
    expect(dec(g)?.kind).toBe('main');
    expect(g.zone('p2', 'deck')).toHaveLength(2);
  });

  it('declining trashes nothing and places nothing', () => {
    const g = start();
    play(g, ID);
    decline(g);
    expect(hand(g, 'p1')).toHaveLength(3);
    expect(g.zone('p2', 'characters')).toHaveLength(2);
  });

  it('with fewer than 2 other cards in hand the cost cannot be paid', () => {
    const g = start([V.c3], [BLUE]);
    play(g, ID);
    // The offer is made but accepting is not legal: the cost cannot be paid with 1 card.
    expect(g.isLegal({ type: 'optional', accept: true, player: 'p1' })).toBe(false);
    decline(g);
    expect(dec(g)?.kind).toBe('main');
    expect(g.zone('p2', 'characters')).toHaveLength(1);
    expect(hand(g, 'p1')).toEqual([BLUE]);
  });

  it('only the opponent’s Characters are affected: a lone Character is placed with no choice left to make', () => {
    const g = start([V.c4]);
    play(g, ID);
    accept(g);
    pick(g, [g.find('p1', 'hand', BLUE), g.find('p1', 'hand', V.c1)]);
    if (dec(g)?.kind === 'choose') pick(g, [g.find('p2', 'characters', V.c4)]);
    expect(g.zone('p2', 'characters')).toHaveLength(0);
    expect(
      g
        .zone('p1', 'characters')
        .map((c) => c.card)
        .sort(),
    ).toEqual([ID, V.c2].sort());
  });
});
