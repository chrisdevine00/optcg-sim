/**
 * OP07-092 Joseph (Character, Black, cost 1, 2000, Counter +1000, type CP0).
 *
 * Card text (cards/data):
 *   "[On Play] You may place 2 cards with a type including "CP" from your trash at the bottom of
 *    your deck in any order: K.O. up to 1 of your opponent's Characters with a cost of 1 or less."
 *
 * Rules: "You may <cost>: <effect>" (CR 8-1-3; RL-31): the cost is optional and paid in full or not
 * at all; if it cannot be paid the effect does not happen. A type "including CP" matches CP0, CP9,
 * etc. "Up to 1" allows 0 (CR 8-4-4-1). A K.O. puts the card in its owner's trash.
 */
import { describe, expect, it } from 'vitest';
import { decision, play } from '../helpers.ts';
import {
  accept,
  choiceCards,
  choose,
  chooseNone,
  decline,
  offered,
  payWith,
  reachablePickSets,
  VAN,
} from './kit.ts';
import { C, mine, orderBy } from './helpers-op07-ind-g4.ts';
import type { PlayerSpec } from '@optcg/engine';

const CP_TRASH = [C.hattori, C.lucciChar, C.shave];

function game(
  trash: string[] = CP_TRASH,
  p2: Partial<PlayerSpec> = { characters: [VAN.komachiyo, VAN.sai] },
) {
  return mine({ hand: [C.joseph], costArea: { active: 1, rested: 0 }, trash }, p2);
}

function pay(g: ReturnType<typeof game>, cards: string[]) {
  const picked = cards.map((card, i) => g.find('p1', 'trash', card, i === 0 ? 0 : 0));
  payWith(g, picked);
  orderBy(g);
}

describe('OP07-092 Joseph: [On Play] place 2 CP cards from trash: K.O. cost 1 or less', () => {
  it('happy path: 2 CP cards go to the bottom of the deck and a cost-1 Character is K.O.’d', () => {
    const g = game();
    const deckBefore = g.zone('p1', 'deck').length;
    play(g, g.find('p1', 'hand', C.joseph));
    if (offered(g, 'p1')) accept(g);
    pay(g, [C.hattori, C.lucciChar]);
    choose(g, [g.find('p2', 'characters', VAN.komachiyo)]);
    expect(g.zone('p2', 'characters').map((c) => c.card)).toEqual([VAN.sai]);
    expect(g.zone('p2', 'trash').map((c) => c.card)).toEqual([VAN.komachiyo]);
    expect(g.zone('p1', 'trash').map((c) => c.card)).toEqual([C.shave]);
    expect(g.zone('p1', 'deck')).toHaveLength(deckBefore + 2);
    expect(
      g
        .zone('p1', 'deck')
        .slice(-2)
        .map((c) => c.card)
        .sort(),
    ).toEqual([C.hattori, C.lucciChar].sort());
  });

  it('the cost can only be paid with cards whose type includes "CP" (a non-CP card is not offered)', () => {
    const g = game([C.hattori, VAN.hajrudin, C.shave, VAN.marco, C.lucciChar]);
    play(g, g.find('p1', 'hand', C.joseph));
    if (offered(g, 'p1')) accept(g);
    const sets = [...reachablePickSets(g)].filter((x) => x !== '');
    for (const set of sets)
      for (const id of set.split('+')) expect([C.hattori, C.shave, C.lucciChar]).toContain(id);
    expect(sets.some((x) => x.includes(VAN.hajrudin) || x.includes(VAN.marco))).toBe(false);
    expect(sets.length).toBeGreaterThan(0);
  });

  it('CP9 and CP0 both count as "including CP"', () => {
    const g = game([C.shave, C.hattori, C.lucciChar]);
    play(g, g.find('p1', 'hand', C.joseph));
    if (offered(g, 'p1')) accept(g);
    const all = [...reachablePickSets(g)].join('+');
    expect(all).toContain(C.shave);
    expect(all).toContain(C.hattori);
  });

  it('only a target with cost 1 or less is offered (cost 2 is not)', () => {
    const g = game();
    play(g, g.find('p1', 'hand', C.joseph));
    if (offered(g, 'p1')) accept(g);
    pay(g, [C.hattori, C.lucciChar]);
    expect(choiceCards(g)).toEqual([VAN.komachiyo]);
  });

  it('only the opponent’s Characters are K.O. targets (your own cost-1 Character is not offered)', () => {
    const g = mine(
      {
        hand: [C.joseph],
        costArea: { active: 1, rested: 0 },
        trash: CP_TRASH,
        characters: [VAN.sunny],
      },
      { characters: [VAN.komachiyo] },
    );
    play(g, g.find('p1', 'hand', C.joseph));
    if (offered(g, 'p1')) accept(g);
    pay(g, [C.hattori, C.lucciChar]);
    expect(choiceCards(g)).toEqual([VAN.komachiyo]);
  });

  it('"You may": declining pays nothing and K.O.s nothing', () => {
    const g = game();
    play(g, g.find('p1', 'hand', C.joseph));
    expect(offered(g, 'p1')).toBe(true);
    decline(g);
    expect(g.zone('p1', 'trash')).toHaveLength(3);
    expect(g.zone('p2', 'characters')).toHaveLength(2);
    expect(decision(g)).toMatchObject({ kind: 'main' });
  });

  it('with only 1 CP card in the trash the cost cannot be paid: no K.O.', () => {
    const g = game([C.hattori, VAN.hajrudin]);
    play(g, g.find('p1', 'hand', C.joseph));
    if (offered(g, 'p1')) {
      // Usable only if the engine lets the player try; accepting must not K.O. anything.
      try {
        accept(g);
      } catch {
        /* ignore */
      }
    }
    expect(g.zone('p2', 'characters')).toHaveLength(2);
  });

  it('"up to 1": after paying the cost the K.O. can be skipped, and the cost stays paid', () => {
    const g = game();
    play(g, g.find('p1', 'hand', C.joseph));
    if (offered(g, 'p1')) accept(g);
    pay(g, [C.hattori, C.lucciChar]);
    chooseNone(g);
    expect(g.zone('p2', 'characters')).toHaveLength(2);
    expect(g.zone('p1', 'trash')).toHaveLength(1);
  });

  it('no opposing Character with cost 1 or less: the cost can be paid, nothing is K.O.’d', () => {
    const g = game(CP_TRASH, { characters: [VAN.sai] });
    play(g, g.find('p1', 'hand', C.joseph));
    if (offered(g, 'p1')) accept(g);
    pay(g, [C.hattori, C.lucciChar]);
    expect(g.zone('p2', 'characters')).toHaveLength(1);
  });
});
