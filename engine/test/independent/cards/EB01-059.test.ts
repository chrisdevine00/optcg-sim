/**
 * EB01-059 Kingdom Come (Event, Yellow, cost 6, {Sky Island}).
 * "[Main] K.O. up to 1 of your opponent's Characters. Then, trash cards from the top of your Life
 *  cards until you have 1 Life card.
 *  [Trigger] K.O. up to 1 of your opponent's Characters with a cost equal to or less than the total
 *  of your and your opponent's Life cards."
 * Q&A: with 2 Life cards each and this card as the Life card being checked after 1 damage, the
 * total is 3 (the checked card has left the Life): a cost 4 Character cannot be K.O.'d, a cost 3
 * one can. With 1 Life card or less the [Main] does not change the number of Life cards.
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  attack,
  chars,
  choose,
  chooseNone,
  fill,
  game,
  gameTheirs,
  hand,
  kind,
  LD,
  life,
  offeredCards,
  passBlock,
  play,
  trash,
  VN,
} from './helpers-eb01-ind-g2.ts';

const K = 'EB01-059';

function main(lifeCards: string[], p2Chars: string[] = [VN.c8, VN.c3]) {
  const g = game(LD.yamato, { hand: [K], life: lifeCards }, { characters: p2Chars });
  play(g, g.find('p1', 'hand', K));
  return g;
}

function triggered(p1Life: number, p2Life: number, p2Chars: string[]) {
  const g = gameTheirs(
    LD.yamato,
    { life: [K, ...fill(VN.mohji, p1Life - 1)] },
    { characters: p2Chars, life: fill(VN.mohji, p2Life) },
  );
  attack(g, g.leader('p2'), g.leader('p1'));
  passBlock(g);
  if (kind(g) === 'counter') act(g, { type: 'endCounter' });
  return g;
}

describe('EB01-059 Kingdom Come', () => {
  it('[Main]: K.O.s a Character of any cost (cost 8)', () => {
    const g = main(fill(VN.mohji, 4));
    expect(offeredCards(g)).toEqual([VN.c3, VN.c8].sort());
    choose(g, [g.find('p2', 'characters', VN.c8)]);
    expect(chars(g, 'p2')).toEqual([VN.c3]);
  });

  it('[Main]: then trashes Life cards from the top until you have 1 Life card (4 → 1)', () => {
    const g = main([VN.c1, VN.c2, VN.c3, VN.c4]);
    choose(g, [g.find('p2', 'characters', VN.c8)]);
    expect(life(g)).toEqual([VN.c4]);
    expect(trash(g).sort()).toEqual([K, VN.c1, VN.c2, VN.c3].sort());
    expect(hand(g)).toEqual([]);
  });

  it('Q&A: with exactly 1 Life card the Life does not change', () => {
    const g = main([VN.c1]);
    choose(g, [g.find('p2', 'characters', VN.c8)]);
    expect(life(g)).toEqual([VN.c1]);
  });

  it('Q&A: with 0 Life cards the Life does not increase', () => {
    const g = main([]);
    choose(g, [g.find('p2', 'characters', VN.c8)]);
    expect(life(g)).toEqual([]);
  });

  it('"up to 1": K.O.ing nobody still trashes the Life down to 1 ("Then")', () => {
    const g = main(fill(VN.mohji, 3));
    chooseNone(g);
    expect(chars(g, 'p2')).toHaveLength(2);
    expect(life(g)).toHaveLength(1);
  });

  it('with no opponent Characters the Life is still trimmed to 1', () => {
    const g = main(fill(VN.mohji, 3), []);
    expect(life(g)).toHaveLength(1);
  });

  it('K.O.s at most 1 Character', () => {
    const g = main(fill(VN.mohji, 2));
    choose(g, [g.find('p2', 'characters', VN.c3)]);
    expect(chars(g, 'p2')).toEqual([VN.c8]);
  });

  it("[Trigger] Q&A: 2 Life each, hit for 1 → total 3: a cost 3 Character can be K.O.'d, a cost 4 cannot", () => {
    const g = triggered(2, 2, [VN.c3, VN.c4]);
    expect(kind(g)).toBe('trigger');
    act(g, { type: 'trigger', activate: true });
    expect(offeredCards(g)).toEqual([VN.c3]);
    choose(g, [g.find('p2', 'characters', VN.c3)]);
    expect(chars(g, 'p2')).toEqual([VN.c4]);
  });

  it('[Trigger] a larger total allows a larger cost (3 + 4 = 7: cost 6 yes, cost 8 no)', () => {
    const g = triggered(4, 4, [VN.c6, VN.c8]);
    act(g, { type: 'trigger', activate: true });
    expect(offeredCards(g)).toEqual([VN.c6]);
  });

  it('[Trigger] does not trim the Life (only the [Main] does)', () => {
    const g = triggered(4, 4, [VN.c6]);
    act(g, { type: 'trigger', activate: true });
    choose(g, [g.find('p2', 'characters', VN.c6)]);
    expect(life(g)).toHaveLength(3);
  });

  it('[Trigger] not activated: the card goes to the hand', () => {
    const g = triggered(2, 2, [VN.c3]);
    act(g, { type: 'trigger', activate: false });
    expect(hand(g)).toEqual([K]);
    expect(chars(g, 'p2')).toEqual([VN.c3]);
  });
});
