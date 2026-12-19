/**
 * EB01-051 Finger Pistol (Event, Black, cost 4, {CP9}).
 * "[Main] You may trash 2 cards from the top of your deck: K.O. up to 1 of your opponent's
 *  Characters with a cost of 5 or less.
 *  [Trigger] Activate this card's [Main] effect."
 * Q&A (EB01-051): with 1 or less cards in the deck you cannot use the [Main] effect (the 2-card
 * cost cannot be paid).
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  attack,
  chars,
  choose,
  chooseNone,
  decline,
  deckCount,
  game,
  gameTheirs,
  hand,
  kind,
  LD,
  offeredCards,
  passBlock,
  play,
  trash,
  VN,
  yesIfAsked,
} from './helpers-eb01-ind-g2.ts';

const F = 'EB01-051';
const DECK = [VN.c1, VN.c2, VN.c3, VN.c4, VN.c5];

function main(p2: string[] = [VN.c5, VN.c6], deck: string[] = DECK) {
  const g = game(LD.cp9, { hand: [F], deck }, { characters: p2 });
  play(g, g.find('p1', 'hand', F));
  return g;
}

function triggered(p2: string[] = [VN.c5, VN.c6]) {
  const g = gameTheirs(
    LD.cp9,
    { life: [F, VN.mohji, VN.mohji], deck: DECK },
    { characters: [VN.c1, ...p2] },
  );
  attack(g, g.leader('p2'), g.leader('p1'));
  passBlock(g);
  if (kind(g) === 'counter') act(g, { type: 'endCounter' });
  return g;
}

describe('EB01-051 Finger Pistol', () => {
  it('[Main]: trashes the top 2 cards of the deck, then K.O.s a cost 5 Character', () => {
    const g = main();
    expect(yesIfAsked(g)).toBe(true);
    choose(g, [g.find('p2', 'characters', VN.c5)]);
    expect(chars(g, 'p2')).toEqual([VN.c6]);
    expect(deckCount(g)).toBe(3);
    expect(trash(g).sort()).toEqual([F, VN.c1, VN.c2].sort());
  });

  it('only cost 5 or less is offered (not cost 6)', () => {
    const g = main([VN.c1, VN.c5, VN.c6]);
    yesIfAsked(g);
    expect(offeredCards(g)).toEqual([VN.c1, VN.c5].sort());
  });

  it('"up to 1": may K.O. nobody; the 2 cards are still trashed', () => {
    const g = main();
    yesIfAsked(g);
    chooseNone(g);
    expect(chars(g, 'p2')).toHaveLength(2);
    expect(deckCount(g)).toBe(3);
  });

  it('"You may": declining trashes nothing and K.O.s nothing (the Event is still used up)', () => {
    const g = main();
    expect(kind(g)).toBe('optional');
    decline(g);
    expect(deckCount(g)).toBe(5);
    expect(chars(g, 'p2')).toHaveLength(2);
    expect(trash(g)).toEqual([F]);
  });

  it("Q&A: with 1 card in the deck the cost cannot be paid: nothing is trashed and nothing K.O.'d", () => {
    const g = main([VN.c5], [VN.c1]);
    if (yesIfAsked(g)) {
      /* the engine offered it; the cost still cannot be paid */
    }
    if (kind(g) === 'choose') chooseNone(g);
    expect(chars(g, 'p2')).toEqual([VN.c5]);
    expect(deckCount(g)).toBe(1);
  });

  it('with an empty deck the cost cannot be paid either', () => {
    const g = main([VN.c5], []);
    yesIfAsked(g);
    if (kind(g) === 'choose') chooseNone(g);
    expect(chars(g, 'p2')).toEqual([VN.c5]);
  });

  it('with exactly 3 cards in the deck the cost can be paid (1 card is left)', () => {
    const g = main([VN.c5], [VN.c1, VN.c2, VN.c3]);
    expect(yesIfAsked(g)).toBe(true);
    choose(g, [g.find('p2', 'characters', VN.c5)]);
    expect(deckCount(g)).toBe(1);
    expect(chars(g, 'p2')).toEqual([]);
  });

  it('[Trigger]: activates the [Main] effect (trash 2 from the deck, K.O. a cost 5 or less Character)', () => {
    const g = triggered();
    expect(kind(g)).toBe('trigger');
    act(g, { type: 'trigger', activate: true });
    expect(yesIfAsked(g)).toBe(true);
    choose(g, [g.find('p2', 'characters', VN.c5)]);
    expect(chars(g, 'p2')).toEqual([VN.c1, VN.c6].sort());
    expect(deckCount(g)).toBe(3);
    expect(trash(g)).toContain(F);
    expect(hand(g)).toEqual([]);
  });

  it("[Trigger] not activated: the card goes to the hand and nothing is K.O.'d", () => {
    const g = triggered();
    act(g, { type: 'trigger', activate: false });
    expect(hand(g)).toEqual([F]);
    expect(chars(g, 'p2')).toHaveLength(3);
  });
});
