/**
 * P-048 Arlong (Blue Character, cost 3, 4000, Counter +1000).
 * Card text: "[DON!! x1] [When Attacking] If you have 4 or more Life cards, your opponent places
 * 1 card from their hand at the bottom of their deck."
 * Q&A (qa_promotion-cards, Q24): the opponent, as owner of the hand, chooses the card.
 */
import { describe, expect, it } from 'vitest';
import {
  attack,
  C,
  choose,
  decision,
  inst,
  kind,
  LD,
  myTurn,
  side,
  times,
} from './helpers-p2-ind-g1.ts';

const ME = 'P-048';

function game(opts: { don?: number; life?: number; oppHand?: string[] } = {}) {
  return myTurn(
    side(LD.luffy, C.gordon, {
      characters: [{ card: ME, don: opts.don ?? 1 }],
      life: times(opts.life ?? 4, C.gordon),
    }),
    side(LD.kaido, C.mohji, { hand: opts.oppHand ?? [C.sunny, C.c4, C.c5] }),
  );
}
const oppHand = (g: ReturnType<typeof game>) =>
  g
    .zone('p2', 'hand')
    .map((c) => c.card)
    .sort();
const oppDeck = (g: ReturnType<typeof game>) => g.zone('p2', 'deck').map((c) => c.card);

function go(g: ReturnType<typeof game>) {
  attack(g, inst(g, 'p1', 'characters', ME), g.leader('p2'));
}

describe('P-048 Arlong [DON!! x1][When Attacking]: with 4+ Life, opponent places 1 hand card at the bottom', () => {
  it('Q24: the opponent chooses the card, and it goes to the bottom of their deck', () => {
    const g = game();
    go(g);
    expect(decision(g)?.player).toBe('p2');
    choose(g, [g.find('p2', 'hand', C.c4)]);
    expect(oppHand(g)).toEqual([C.sunny, C.c5].sort());
    expect(oppDeck(g)).toHaveLength(16);
    expect(oppDeck(g).at(-1)).toBe(C.c4);
  });

  it('the opponent may pick any card in hand (all three are offered)', () => {
    const g = game();
    go(g);
    const ids = g
      .legal()
      .flatMap((a) => (a.type === 'pick' && typeof a.choice === 'string' ? [a.choice] : []));
    expect(ids).toHaveLength(3);
  });

  it('exactly 1 card is placed, not more', () => {
    const g = game();
    go(g);
    choose(g, [g.find('p2', 'hand', C.sunny)]);
    expect(oppHand(g)).toHaveLength(2);
  });

  it('boundary: 4 Life is enough, 5 also works', () => {
    const g = game({ life: 5 });
    go(g);
    choose(g, [g.find('p2', 'hand', C.sunny)]);
    expect(oppHand(g)).toHaveLength(2);
  });

  it('3 Life: the condition fails and the opponent keeps their hand', () => {
    const g = game({ life: 3 });
    go(g);
    expect(oppHand(g)).toHaveLength(3);
    expect(kind(g)).toBe('block');
  });

  it('[DON!! x1]: without DON!! attached nothing happens', () => {
    const g = game({ don: 0 });
    go(g);
    expect(oppHand(g)).toHaveLength(3);
    expect(kind(g)).toBe('block');
  });

  it('the card is placed at the bottom, not the top of the deck', () => {
    const g = game({ oppHand: [C.c5] });
    go(g);
    if (kind(g) === 'choose') choose(g, [g.find('p2', 'hand', C.c5)]);
    expect(oppDeck(g)[0]).toBe(C.mohji);
    expect(oppDeck(g).at(-1)).toBe(C.c5);
  });

  it('with only one card in hand it is placed (no real choice), the hand is empty', () => {
    const g = game({ oppHand: [C.c5] });
    go(g);
    if (kind(g) === 'choose') choose(g, [g.find('p2', 'hand', C.c5)]);
    expect(oppHand(g)).toEqual([]);
  });

  it('the opponent has no cards in hand: no effect and no prompt', () => {
    const g = game({ oppHand: [] });
    go(g);
    expect(kind(g)).toBe('block');
    expect(oppDeck(g)).toHaveLength(15);
  });
});
