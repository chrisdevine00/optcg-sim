/**
 * ST07-005 Charlotte Daifuku (Yellow Character, cost 4, 5000, Counter +1000, {Big Mom Pirates}).
 * "[DON!! x1] [When Attacking] You may add 1 card from the top or bottom of your Life cards to your hand:
 *  Add up to 1 card from the top of your deck to the top of your Life cards."
 */
import { describe, expect, it } from 'vitest';
import {
  accept,
  at,
  attack,
  decline,
  deck,
  hand,
  kind,
  LIFE,
  option,
  pos,
  VN,
  resolveHits,
} from './helpers-st0109-ind-g4.ts';

const U = 'ST07-005';
const TOP = VN.c4;

function game(
  life: string[],
  don = 1,
  deckCards: string[] = [TOP, VN.c5, ...Array(8).fill(VN.gordon)],
) {
  const g = pos(
    {
      characters: [{ card: U, don }],
      life,
      deck: deckCards,
      costArea: { active: 10 - don, rested: 0 },
    },
    { characters: [VN.c1] },
  );
  attack(g, at(g, 'p1', 'characters', U), g.leader('p2'));
  return g;
}

const lifeIds = (g: ReturnType<typeof pos>) => g.zone('p1', 'life').map((c) => c.card);

/** The "up to 1" of the deck half is asked as a yes/no ("add the top card of your deck?"): say yes. */
function takeDeckCard(g: ReturnType<typeof pos>) {
  if (kind(g) === 'optional') accept(g);
}

describe('ST07-005 Charlotte Daifuku', () => {
  it('top Life card to hand, then the top deck card goes on top of Life (Life count unchanged)', () => {
    const g = game([...LIFE]);
    accept(g);
    option(g, 'top');
    takeDeckCard(g);
    expect(lifeIds(g)).toEqual([TOP, LIFE[1], LIFE[2]]);
    expect(g.zone('p1', 'life')).toHaveLength(3);
    expect(hand(g)).toEqual([LIFE[0]]);
    expect(deck(g)).toHaveLength(9);
    expect(deck(g)[0]).toBe(VN.c5);
  });

  it('bottom Life card to hand, deck card goes on top', () => {
    const g = game([...LIFE]);
    accept(g);
    option(g, 'bottom');
    takeDeckCard(g);
    expect(hand(g)).toEqual([LIFE[2]]);
    expect(lifeIds(g)).toEqual([TOP, LIFE[0], LIFE[1]]);
  });

  it('"You may": declining changes nothing', () => {
    const g = game([...LIFE]);
    decline(g);
    expect(lifeIds(g)).toEqual([...LIFE]);
    expect(hand(g)).toEqual([]);
    expect(deck(g)).toHaveLength(10);
  });

  it('[DON!! x1]: with no DON!! attached the effect is not offered', () => {
    const g = game([...LIFE], 0);
    expect(kind(g)).not.toBe('optional');
    expect(lifeIds(g)).toEqual([...LIFE]);
    expect(hand(g)).toEqual([]);
  });

  it('with 0 Life the cost cannot be paid: nothing is added from the deck', () => {
    const g = game([]);
    if (kind(g) === 'optional') {
      expect(g.legal().some((a) => a.type === 'optional' && a.accept)).toBe(false);
      decline(g);
    }
    expect(lifeIds(g)).toEqual([]);
    expect(deck(g)).toHaveLength(10);
  });

  it('the deck card is added from the TOP of the deck, not chosen', () => {
    const g = game([LIFE[0]], 1, [VN.c6, VN.c1, ...Array(8).fill(VN.gordon)]);
    accept(g);
    if (kind(g) === 'choose') option(g, 'top');
    takeDeckCard(g);
    expect(lifeIds(g)).toEqual([VN.c6]);
  });

  it('"up to 1": saying no to the deck half keeps the Life card in hand and Life 1 lower', () => {
    const g = game([...LIFE]);
    accept(g);
    option(g, 'top');
    if (kind(g) === 'optional') decline(g);
    expect(lifeIds(g)).toEqual([LIFE[1], LIFE[2]]);
    expect(hand(g)).toEqual([LIFE[0]]);
    expect(deck(g)).toHaveLength(10);
  });

  it('only 1 card is added to Life, so Life never grows', () => {
    const g = game([...LIFE]);
    accept(g);
    option(g, 'top');
    takeDeckCard(g);
    expect(lifeIds(g)).toHaveLength(3);
  });

  it('does not repeat for the next attack in the same turn without a new trigger (control: one use)', () => {
    const g = game([...LIFE]);
    accept(g);
    option(g, 'top');
    takeDeckCard(g);
    resolveHits(g);
    expect(lifeIds(g)).toHaveLength(3);
  });
});
