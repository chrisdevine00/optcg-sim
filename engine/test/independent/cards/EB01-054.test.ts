/**
 * EB01-054 Gan.Fall (Character, Yellow, cost 3, 4000, Counter +1000, {Slash}, {Sky Island}).
 * "[Blocker]
 *  [On Play] If your opponent has 1 or less Life cards, K.O. up to 1 of your opponent's Characters
 *  with a cost of 3 or less."
 */
import { describe, expect, it } from 'vitest';
import {
  attack,
  blockers,
  chars,
  choose,
  chooseNone,
  fill,
  gameTheirs,
  game,
  kind,
  LD,
  offeredCards,
  play,
  trash,
  VN,
} from './helpers-eb01-ind-g2.ts';

const G = 'EB01-054';

function onPlay(oppLife: number, p2: string[] = [VN.c2, VN.c3, VN.c4]) {
  const g = game(LD.yamato, { hand: [G] }, { characters: p2, life: fill(VN.mohji, oppLife) });
  play(g, g.find('p1', 'hand', G));
  return g;
}

describe('EB01-054 Gan.Fall', () => {
  it('[Blocker]: can block an attack on your Leader', () => {
    const g = gameTheirs(LD.yamato, { characters: [G] }, { characters: [VN.c3] });
    attack(g, g.find('p2', 'characters', VN.c3), g.leader('p1'));
    expect(blockers(g)).toEqual([g.find('p1', 'characters', G)]);
  });

  it('[On Play] with the opponent at 1 Life: K.O.s a cost 3 Character', () => {
    const g = onPlay(1);
    expect(kind(g)).toBe('choose');
    choose(g, [g.find('p2', 'characters', VN.c3)]);
    expect(chars(g, 'p2')).toEqual([VN.c2, VN.c4].sort());
    expect(trash(g, 'p2')).toEqual([VN.c3]);
  });

  it('[On Play] with the opponent at 0 Life ("1 or less"): still K.O.s', () => {
    const g = onPlay(0);
    expect(kind(g)).toBe('choose');
    choose(g, [g.find('p2', 'characters', VN.c2)]);
    expect(chars(g, 'p2')).toEqual([VN.c3, VN.c4].sort());
  });

  it('[On Play] with the opponent at 2 Life: nothing happens', () => {
    const g = onPlay(2);
    expect(kind(g)).toBe('main');
    expect(chars(g, 'p2')).toHaveLength(3);
  });

  it("the condition counts the opponent's Life, not yours (your own 1 Life does not count)", () => {
    const g = game(
      LD.yamato,
      { hand: [G], life: [VN.mohji] },
      { characters: [VN.c2], life: fill(VN.mohji, 4) },
    );
    play(g, g.find('p1', 'hand', G));
    expect(kind(g)).toBe('main');
    expect(chars(g, 'p2')).toEqual([VN.c2]);
  });

  it('only cost 3 or less is offered (not cost 4)', () => {
    const g = onPlay(1);
    expect(offeredCards(g)).toEqual([VN.c2, VN.c3].sort());
  });

  it('"up to 1": may K.O. nobody', () => {
    const g = onPlay(1);
    chooseNone(g);
    expect(chars(g, 'p2')).toHaveLength(3);
  });

  it('K.O.s only 1 Character', () => {
    const g = onPlay(1, [VN.c1, VN.c2]);
    choose(g, [g.find('p2', 'characters', VN.c1)]);
    expect(chars(g, 'p2')).toEqual([VN.c2]);
    expect(kind(g)).toBe('main');
  });

  it('with no Character of cost 3 or less nothing happens even at 1 Life', () => {
    const g = onPlay(1, [VN.c4, VN.c5]);
    expect(kind(g)).toBe('main');
    expect(chars(g, 'p2')).toHaveLength(2);
  });
});
