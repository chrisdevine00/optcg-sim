/**
 * EB01-046 Brook (Character, Black, cost 3, 4000, Counter +1000, {Slash}, {Straw Hat Crew}).
 * "[On Play]/[When Attacking] Give up to 1 of your opponent's Characters −1 cost during this turn.
 *  Then, K.O. up to 1 of your opponent's Characters with a cost of 0."
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  attack,
  chars,
  choose,
  chooseNone,
  game,
  kind,
  LD,
  makeCostZero,
  offeredCards,
  play,
  trash,
  VN,
} from './helpers-eb01-ind-g2.ts';

const B = 'EB01-046';

function onPlay(p2: string[], hand: string[] = [B]) {
  const g = game(LD.cp9, { hand }, { characters: p2 });
  return g;
}

describe('EB01-046 Brook', () => {
  it('[On Play]: −1 cost to a cost 1 Character, then K.O.s it (cost 0)', () => {
    const g = onPlay([VN.c1, VN.c3]);
    play(g, g.find('p1', 'hand', B));
    choose(g, [g.find('p2', 'characters', VN.c1)]);
    expect(kind(g)).toBe('choose');
    choose(g, [g.find('p2', 'characters', VN.c1)]);
    expect(chars(g, 'p2')).toEqual([VN.c3]);
    expect(trash(g, 'p2')).toEqual([VN.c1]);
  });

  it('the K.O. step offers only cost 0 Characters (the −1 just given counts, a cost 2 → 1 does not)', () => {
    const g = onPlay([VN.c1, VN.c2]);
    play(g, g.find('p1', 'hand', B));
    choose(g, [g.find('p2', 'characters', VN.c1)]);
    expect(offeredCards(g)).toEqual([VN.c1]);
  });

  it('−1 on a cost 2 Character leaves it at cost 1: nothing to K.O.', () => {
    const g = onPlay([VN.c2]);
    play(g, g.find('p1', 'hand', B));
    choose(g, [g.find('p2', 'characters', VN.c2)]);
    expect(g.card(g.find('p2', 'characters', VN.c2)).cost).toBe(1);
    expect(chars(g, 'p2')).toEqual([VN.c2]);
    expect(kind(g)).toBe('main');
  });

  it('K.O.s a Character that already had cost 0 (made with Hina) while the −1 goes to another Character', () => {
    const g = game(LD.cp9, { hand: [VN.hina, B] }, { characters: [VN.c2, VN.c4] });
    makeCostZero(g, g.find('p2', 'characters', VN.c2));
    play(g, g.find('p1', 'hand', B));
    choose(g, [g.find('p2', 'characters', VN.c4)]);
    expect(offeredCards(g)).toEqual([VN.c2]);
    choose(g, [g.find('p2', 'characters', VN.c2)]);
    expect(chars(g, 'p2')).toEqual([VN.c4]);
    expect(g.card(g.find('p2', 'characters', VN.c4)).cost).toBe(3);
  });

  it('"up to 1" on the −1: choosing nobody still lets the K.O. step run', () => {
    const g = game(LD.cp9, { hand: [VN.hina, B] }, { characters: [VN.c2, VN.c4] });
    makeCostZero(g, g.find('p2', 'characters', VN.c2));
    play(g, g.find('p1', 'hand', B));
    chooseNone(g);
    expect(kind(g)).toBe('choose');
    choose(g, [g.find('p2', 'characters', VN.c2)]);
    expect(chars(g, 'p2')).toEqual([VN.c4]);
  });

  it('"up to 1" on the K.O.: may K.O. nobody; the −1 stays', () => {
    const g = onPlay([VN.c1]);
    play(g, g.find('p1', 'hand', B));
    choose(g, [g.find('p2', 'characters', VN.c1)]);
    chooseNone(g);
    expect(chars(g, 'p2')).toEqual([VN.c1]);
    expect(g.card(g.find('p2', 'characters', VN.c1)).cost).toBe(0);
  });

  it('the −1 cost lasts only this turn', () => {
    const g = onPlay([VN.c3]);
    play(g, g.find('p1', 'hand', B));
    choose(g, [g.find('p2', 'characters', VN.c3)]);
    expect(g.card(g.find('p2', 'characters', VN.c3)).cost).toBe(2);
    act(g, { type: 'endTurn' });
    expect(g.card(g.find('p2', 'characters', VN.c3)).cost).toBe(3);
  });

  it('[When Attacking]: the same effect runs when Brook attacks', () => {
    const g = game(LD.cp9, { characters: [B] }, { characters: [VN.c1, VN.c3] });
    attack(g, g.find('p1', 'characters', B), g.leader('p2'));
    expect(kind(g)).toBe('choose');
    choose(g, [g.find('p2', 'characters', VN.c1)]);
    choose(g, [g.find('p2', 'characters', VN.c1)]);
    expect(chars(g, 'p2')).toEqual([VN.c3]);
  });

  it('[On Play] with no opponent Characters: nothing happens', () => {
    const g = onPlay([]);
    play(g, g.find('p1', 'hand', B));
    expect(kind(g)).toBe('main');
  });
});
