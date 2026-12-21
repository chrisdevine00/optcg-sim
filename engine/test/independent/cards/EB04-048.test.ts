/**
 * EB04-048 Rob Lucci (Black Character, cost 4, 6000, no Counter, {CP0}/{Egghead}).
 * "If your Leader's type includes "CP", this Character gains +1000 power and +2 cost for every 5
 *  cards in your trash.
 *  [On Play] You may trash 1 of your Characters: Draw 1 card."
 */
import { describe, expect, it } from 'vitest';
import {
  accept,
  act,
  at,
  atMain,
  chars,
  choose,
  deck,
  hand,
  HL,
  kind,
  LD,
  offered,
  playFromHand,
  pos,
  times,
  trash,
  VN,
} from './helpers-held-ind-gA.ts';

const LUCCI = 'EB04-048';
const junk = (n: number) => times(n, VN.c1);
const stats = (g: ReturnType<typeof pos>, who: 'p1' | 'p2' = 'p1') => {
  const c = g.card(at(g, who, 'characters', LUCCI));
  return { power: c.power, cost: c.cost };
};
const withLucci = (n: number, leader: string = HL.cp0) =>
  pos({ leader, characters: [LUCCI], trash: junk(n) });

describe('EB04-048 Rob Lucci: static bonus', () => {
  it('CP Leader, fewer than 5 cards in trash: printed 6000 power and cost 4', () => {
    expect(stats(withLucci(4))).toEqual({ power: 6000, cost: 4 });
  });

  it('5 cards in trash: +1000 power and +2 cost', () => {
    expect(stats(withLucci(5))).toEqual({ power: 7000, cost: 6 });
  });

  it('10 cards in trash: +2000 power and +4 cost', () => {
    expect(stats(withLucci(10))).toEqual({ power: 8000, cost: 8 });
  });

  it('"for every 5": 9 cards still counts once, 15 counts three times', () => {
    expect(stats(withLucci(9))).toEqual({ power: 7000, cost: 6 });
    expect(stats(withLucci(15))).toEqual({ power: 9000, cost: 10 });
  });

  it('a Leader that is not a CP type gets no bonus, however big the trash', () => {
    expect(stats(withLucci(10, LD.luffy))).toEqual({ power: 6000, cost: 4 });
  });

  it('"type includes CP": a {CP9} Leader works as well as a {CP0} one', () => {
    expect(stats(withLucci(5, HL.cp9))).toEqual({ power: 7000, cost: 6 });
  });

  it("only your own trash counts, not the opponent's", () => {
    const g = pos({ leader: HL.cp0, characters: [LUCCI], trash: junk(2) }, { trash: junk(12) });
    expect(stats(g)).toEqual({ power: 6000, cost: 4 });
  });

  it('the bonus follows the trash during the game: 4 cards, then a fifth arrives', () => {
    // Trash a card from hand with a Counter-less discard: use Lucci\'s own [On Play] on a second copy.
    const g = pos({
      leader: HL.cp0,
      hand: [LUCCI],
      characters: [VN.c1],
      trash: junk(4),
      deck: times(5, VN.gordon),
    });
    playFromHand(g, LUCCI);
    // The [On Play] cost: trash Sunny-Kun (the 5th card in trash).
    expect(kind(g)).toBe('optional');
    accept(g);
    choose(g, [at(g, 'p1', 'characters', VN.c1)]);
    expect(trash(g)).toHaveLength(5);
    expect(stats(g)).toEqual({ power: 7000, cost: 6 });
  });
});

describe('EB04-048 Rob Lucci: [On Play]', () => {
  const play = (chs: string[]) => {
    const g = pos({ hand: [LUCCI], characters: chs, deck: times(5, VN.gordon) });
    playFromHand(g, LUCCI);
    return g;
  };

  it('trash 1 of your Characters: draw 1 card', () => {
    const g = play([VN.c3]);
    expect(kind(g)).toBe('optional');
    accept(g);
    choose(g, [at(g, 'p1', 'characters', VN.c3)]);
    expect(trash(g)).toEqual([VN.c3]);
    expect(hand(g)).toEqual([VN.gordon]);
    expect(deck(g)).toHaveLength(4);
    expect(chars(g)).toEqual([LUCCI]);
  });

  it('the cost may be any of your Characters, Lucci himself included', () => {
    const g = play([VN.c3, VN.c5]);
    accept(g);
    expect(offered(g)).toEqual([LUCCI, VN.c3, VN.c5].sort());
    choose(g, [at(g, 'p1', 'characters', LUCCI)]);
    expect(chars(g)).toEqual([VN.c3, VN.c5]);
    expect(hand(g)).toEqual([VN.gordon]);
  });

  it('declining the "you may" cost: no Character trashed, no draw', () => {
    const g = play([VN.c3]);
    act(g, { type: 'optional', accept: false });
    expect(chars(g).sort()).toEqual([LUCCI, VN.c3].sort());
    expect(hand(g)).toEqual([]);
    expect(atMain(g)).toBe(true);
  });

  it("only your own Characters can be trashed: the opponent's are not offered", () => {
    const g = pos(
      { hand: [LUCCI], characters: [VN.c3], deck: times(5, VN.gordon) },
      { characters: [VN.c4] },
    );
    playFromHand(g, LUCCI);
    accept(g);
    expect(offered(g)).toEqual([LUCCI, VN.c3].sort());
  });
});
