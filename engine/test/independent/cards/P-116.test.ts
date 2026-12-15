/**
 * P-116 Nico Robin (Black Character, cost 2, 1000, Counter +1000, {Straw Hat Crew}/{Former Baroque Works}).
 * "[Blocker] [On K.O.] If you have 7 or more cards in your trash, draw 1 card and trash 1 card from
 *  your hand."
 * Reading: [On K.O.] triggers after Robin has been K.O.'d, so Robin herself is already in the trash
 * when the condition is checked (6 other cards + Robin = 7).
 */
import { describe, expect, it } from 'vitest';
import { lightning } from './op18/kit-c.ts';
import {
  act,
  at,
  atMain,
  blockWith,
  chars,
  choose,
  deck,
  endBattle,
  hand,
  kind,
  LD,
  pos,
  times,
  trash,
  VN,
} from './helpers-st37-38.ts';

const R = 'P-116';

function koBattle(trashSize: number, handCards: string[] = [VN.c1]) {
  const g = pos(
    { characters: [{ card: R, rested: true }], trash: times(trashSize, VN.c2), hand: handCards },
    { characters: [VN.c3] },
    'p2',
  );
  act(g, {
    type: 'attack',
    attacker: at(g, 'p2', 'characters', VN.c3),
    target: at(g, 'p1', 'characters', R),
  });
  endBattle(g);
  return g;
}

describe('P-116 Robin', () => {
  it("[Blocker]: blocks a 3000 attacker (and is K.O.'d at 1000 power)", () => {
    const g = pos({ characters: [R], trash: [] }, { characters: [VN.c3] }, 'p2');
    act(g, { type: 'attack', attacker: at(g, 'p2', 'characters', VN.c3), target: g.leader('p1') });
    blockWith(g, at(g, 'p1', 'characters', R));
    expect(g.zone('p1', 'life')).toHaveLength(3);
    expect(chars(g, 'p1')).toEqual([]);
  });

  it('7 other cards in trash: draw 1, then trash 1 card of my choice from hand', () => {
    const g = koBattle(7, [VN.c1, VN.c4]);
    expect(kind(g)).toBe('choose');
    expect(g.decider).toBe('p1');
    expect(hand(g)).toHaveLength(3);
    expect(deck(g)).toHaveLength(9);
    choose(g, [g.find('p1', 'hand', VN.c4)]);
    expect(hand(g).sort()).toEqual([VN.c1, VN.gordon].sort());
    expect(trash(g)).toHaveLength(9);
    expect(atMain(g, 'p2')).toBe(true);
  });

  it('6 other cards + Robin herself in the trash = 7: the condition holds', () => {
    const g = koBattle(6, [VN.c1]);
    expect(kind(g)).toBe('choose');
    expect(hand(g)).toHaveLength(2);
  });

  it('5 other cards + Robin = 6: nothing happens', () => {
    const g = koBattle(5, [VN.c1]);
    expect(atMain(g, 'p2')).toBe(true);
    expect(hand(g)).toEqual([VN.c1]);
    expect(deck(g)).toHaveLength(10);
  });

  it('an empty hand: the drawn card is the one trashed', () => {
    const g = koBattle(8, []);
    if (kind(g) === 'choose') choose(g, [g.zone('p1', 'hand')[0]!.instance]);
    expect(hand(g)).toEqual([]);
    expect(trash(g)).toHaveLength(10);
  });

  it("K.O.'d by an opponent's effect: also fires (with enough cards in trash)", () => {
    const g = pos(
      { characters: [R], trash: times(8, VN.c2), hand: [VN.c1] },
      { leader: LD.kaido, hand: ['OP09-077'] },
      'p2',
    );
    lightning(g, at(g, 'p1', 'characters', R));
    expect(kind(g)).toBe('choose');
    choose(g, [g.find('p1', 'hand', VN.c1)]);
    expect(hand(g)).toHaveLength(1);
  });
});
