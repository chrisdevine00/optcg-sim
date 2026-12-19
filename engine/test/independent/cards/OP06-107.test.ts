/**
 * OP06-107 Kouzuki Momonosuke (Yellow Character, cost 5, 6000, no Counter, {Land of Wano}/{Kouzuki Clan}).
 * Text: "[Blocker] ... [On Play] Add up to 1 of your "Land of Wano" type Characters other than [Kouzuki Momonosuke] to
 * the top or bottom of the owner's Life cards face-up."
 * Rules: "other than [Kouzuki Momonosuke]" excludes every card with that name (ST09-006 included).
 */
import { describe, expect, it } from 'vitest';
import { act, attack } from '../helpers.ts';
import {
  C,
  mine,
  theirs,
  zone,
  n,
  blockers,
  offeredIds,
  choose,
  pickMode,
  kind,
  passBlock,
} from './helpers-op06-ind-g4.ts';

const MOMO = 'OP06-107';
const LIFE = [C.c4, C.c5, C.c6];

function play(p1: Parameters<typeof mine>[0] = {}, p2: Parameters<typeof mine>[1] = {}) {
  const g = mine({ hand: [MOMO], life: LIFE, ...p1 }, p2);
  act(g, { type: 'playCard', card: g.find('p1', 'hand', MOMO) });
  return g;
}

describe('OP06-107 Kouzuki Momonosuke: [Blocker]; [On Play] put a {Land of Wano} Character into your Life', () => {
  it('has [Blocker]: it can block an attack on our Leader', () => {
    const g = theirs({ characters: [MOMO] }, { characters: [C.c3] });
    attack(g, g.find('p2', 'characters', C.c3), g.leader('p1'));
    expect(kind(g)).toBe('block');
    expect(blockers(g)).toEqual([g.find('p1', 'characters', MOMO)]);
  });

  it('top: the chosen {Land of Wano} Character goes face-up on top of our Life', () => {
    const g = play({ characters: [C.wano3] });
    choose(g, [g.find('p1', 'characters', C.wano3)]);
    pickMode(g, 'top');
    expect(zone(g, 'p1', 'life')).toEqual([C.wano3, ...LIFE]);
    expect(g.card(g.find('p1', 'life', C.wano3)).faceUp).toBe(true);
    expect(zone(g, 'p1', 'characters')).toEqual([MOMO]);
  });

  it('bottom: it goes face-up to the bottom', () => {
    const g = play({ characters: [C.wano3] });
    choose(g, [g.find('p1', 'characters', C.wano3)]);
    pickMode(g, 'bottom');
    expect(zone(g, 'p1', 'life')).toEqual([...LIFE, C.wano3]);
    expect(g.card(g.find('p1', 'life', C.wano3)).faceUp).toBe(true);
  });

  it('offers only {Land of Wano} Characters other than [Kouzuki Momonosuke] (any card of that name)', () => {
    const g = play({ characters: [C.wano3, C.wano5, C.momo2, C.c3] });
    expect(offeredIds(g)).toEqual([C.wano3, C.wano5].sort());
  });

  it('never offers the opponent\'s Characters ("your", "the owner\'s Life")', () => {
    const g = play({ characters: [C.wano3] }, { characters: [C.wano5] });
    expect(offeredIds(g)).toEqual([C.wano3]);
  });

  it('"up to 1": may add nobody', () => {
    const g = play({ characters: [C.wano3] });
    choose(g, []);
    expect(zone(g, 'p1', 'life')).toEqual(LIFE);
    expect(zone(g, 'p1', 'characters').sort()).toEqual([MOMO, C.wano3].sort());
  });

  it('with no eligible Character nothing is asked and nothing happens', () => {
    const g = play({ characters: [C.c3] });
    expect(kind(g)).toBe('main');
    expect(n(g, 'p1', 'life')).toBe(3);
  });

  it('exactly 1 Character is added even if 2 qualify', () => {
    const g = play({ characters: [C.wano3, C.wano5] });
    choose(g, [g.find('p1', 'characters', C.wano5)]);
    pickMode(g, 'top');
    expect(n(g, 'p1', 'life')).toBe(4);
    expect(zone(g, 'p1', 'characters').sort()).toEqual([MOMO, C.wano3].sort());
  });

  it('a [Blocker] block works as usual: the blocker takes the attack', () => {
    const g = theirs({ characters: [MOMO] }, { characters: [C.c3] });
    attack(g, g.find('p2', 'characters', C.c3), g.leader('p1'));
    act(g, { type: 'block', blocker: g.find('p1', 'characters', MOMO) });
    expect(g.life('p1')).toBe(4);
  });
});
void passBlock;
