/**
 * OP04-086 Chinjao (Black Character, cost 5, 6000, Counter +1000, {Happosui Army}/{Dressrosa}).
 * "[DON!! x1] When this Character battles and K.O.'s your opponent's Character, draw 2 cards and
 * trash 2 cards from your hand."
 *
 * Scenery: OP01-023 Marco (cost 3, 5000), OP01-018 Hajrudin (cost 4, 6000), OP02-007 Thatch (cost 6, 8000),
 * OP09-072 Franky (cost 4, 5000, [Blocker]), OP02-060 Mohji (cost 1, 3000), ST05-007 Gordon (cost 1, 3000).
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  at,
  atMain,
  attack,
  choose,
  endBattle,
  blockWith,
  hand,
  kind,
  offered,
  pos,
  trash,
  deck,
  VN,
  type Side,
} from './helpers-st37-38.ts';
import { pickCard } from './helpers-st37-38.ts';

const CHIN = 'OP04-086';
const MARCO = VN.c3;
const HAJRUDIN = VN.c4;
const THATCH = VN.c6;
const FRANKY = 'OP09-072';
const H1 = 'OP02-060';
const H2 = 'OP01-010';
const H3 = 'ST01-003';
const D1 = 'ST05-007';
const D2 = 'OP03-023';

/** p1's Chinjao (with `don` DON!! given) attacks p2's rested `target` and the battle runs without block/counter. */
function chinjaoAttacks(target: string, don: number, p1: Side = {}) {
  const g = pos(
    {
      costArea: { active: 10 - don, rested: 0 },
      characters: [{ card: CHIN, don }],
      hand: [H1, H2, H3],
      deck: [D1, D2, D1, D2, D1],
      ...p1,
    },
    { characters: [{ card: target, rested: true }] },
  );
  attack(g, at(g, 'p1', 'characters', CHIN), at(g, 'p2', 'characters', target));
  endBattle(g);
  return g;
}

describe('OP04-086 Chinjao', () => {
  it('with 1 DON!! attached: K.O.ing a Character draws 2, then asks to trash 2 from the hand (5 cards)', () => {
    const g = chinjaoAttacks(MARCO, 1);
    expect(g.zone('p2', 'characters')).toHaveLength(0);
    expect(g.zone('p2', 'trash').map((c) => c.card)).toEqual([MARCO]);
    expect(kind(g)).toBe('choose');
    expect(g.decider).toBe('p1');
    expect(hand(g)).toHaveLength(5);
    expect(deck(g)).toHaveLength(3);
  });

  it('the trash choice covers the whole hand, including the 2 cards just drawn', () => {
    const g = chinjaoAttacks(MARCO, 1);
    // Picks must be made in canonical order, so the last card in that order is not offered first;
    // the rest of the hand, drawn cards included, must be.
    const o = offered(g);
    expect(o).toEqual(expect.arrayContaining([D1, D2]));
    for (const c of o) expect([H1, H2, H3, D1, D2]).toContain(c);
  });

  it('trashes exactly the 2 chosen cards: the hand ends at its original size', () => {
    const g = chinjaoAttacks(MARCO, 1);
    choose(g, [g.find('p1', 'hand', H1), g.find('p1', 'hand', D1)]);
    expect(hand(g).sort()).toEqual([H2, H3, D2].sort());
    expect(trash(g).sort()).toEqual([H1, D1].sort());
    expect(atMain(g, 'p1')).toBe(true);
  });

  it('draws before trashing: with an empty hand the 2 drawn cards are the ones trashed', () => {
    const g = chinjaoAttacks(MARCO, 1, { hand: [] });
    // Nothing else is in the hand, so either the engine trashes both on its own or asks about them.
    if (kind(g) === 'choose')
      choose(
        g,
        g.zone('p1', 'hand').map((c) => c.instance),
      );
    expect(hand(g)).toEqual([]);
    expect(trash(g).sort()).toEqual([D1, D2].sort());
    expect(deck(g)).toHaveLength(3);
  });

  it('without a DON!! attached the effect does not fire (the K.O. still happens)', () => {
    const g = chinjaoAttacks(MARCO, 0);
    expect(g.zone('p2', 'trash').map((c) => c.card)).toEqual([MARCO]);
    expect(hand(g)).toHaveLength(3);
    expect(deck(g)).toHaveLength(5);
    expect(atMain(g, 'p1')).toBe(true);
  });

  it('[DON!! x1] means at least 1: with 3 DON!! attached it still fires', () => {
    const g = chinjaoAttacks(MARCO, 3);
    expect(kind(g)).toBe('choose');
    expect(hand(g)).toHaveLength(5);
  });

  it('boundary: 6000 power ties a 6000 power Character, which is K.O.d, so the effect fires', () => {
    const g = chinjaoAttacks(HAJRUDIN, 1);
    expect(g.zone('p2', 'trash').map((c) => c.card)).toEqual([HAJRUDIN]);
    expect(kind(g)).toBe('choose');
  });

  it('no K.O. (the Character has more power: 8000 Thatch vs 7000): nothing is drawn or trashed', () => {
    const g = chinjaoAttacks(THATCH, 1);
    expect(g.zone('p2', 'characters')).toHaveLength(1);
    expect(hand(g)).toHaveLength(3);
    expect(deck(g)).toHaveLength(5);
    expect(atMain(g, 'p1')).toBe(true);
  });

  it('attacking the Leader does not fire it', () => {
    const g = pos(
      {
        costArea: { active: 9, rested: 0 },
        characters: [{ card: CHIN, don: 1 }],
        hand: [H1],
        deck: [D1, D2, D1, D2],
      },
      {},
    );
    attack(g, at(g, 'p1', 'characters', CHIN), g.leader('p2'));
    endBattle(g);
    expect(hand(g)).toEqual([H1]);
    expect(deck(g)).toHaveLength(4);
    expect(g.life('p2')).toBe(2);
  });

  it('fires when the K.O.d Character was a [Blocker] that blocked Chinjao (7000 vs Franky 5000)', () => {
    const g = pos(
      {
        costArea: { active: 9, rested: 0 },
        characters: [{ card: CHIN, don: 1 }],
        hand: [H1, H2],
        deck: [D1, D2, D1, D2],
      },
      { characters: [FRANKY] },
    );
    attack(g, at(g, 'p1', 'characters', CHIN), g.leader('p2'));
    blockWith(g, at(g, 'p2', 'characters', FRANKY));
    expect(g.zone('p2', 'trash').map((c) => c.card)).toEqual([FRANKY]);
    expect(kind(g)).toBe('choose');
    expect(hand(g)).toHaveLength(4);
  });

  it('is mandatory: no optional prompt, the trash pick is the first question', () => {
    const g = chinjaoAttacks(MARCO, 1);
    expect(kind(g)).toBe('choose');
    // Pick two and make sure it completes.
    pickCard(g, g.find('p1', 'hand', H1));
    pickCard(g, g.find('p1', 'hand', H2));
    expect(hand(g)).toHaveLength(3);
    void act;
  });
});
