/**
 * OP07-069 Pickles (Character, Purple, cost 3, 4000, Counter 1000, type Foxy Pirates).
 *
 * Card text: "If the number of DON!! cards on your field is equal to or less than the number on your
 * opponent's field, your [Foxy Pirates] type Characters other than [Pickles] cannot be K.O.'d by your
 * opponent's effects."
 *
 * Rules: a permanent effect, re-checked continuously (CR 8-1-3-3). "K.O.'d by effects" does not stop
 * a K.O. in battle or other removal (bottom of deck). Pickles himself is excluded by the text.
 */
import { describe, expect, it } from 'vitest';
import { act, attack, passBlock, play } from '../helpers.ts';
import { chooseIfAsked, PURPLE, RED, side, sortedIds, theirTurn, VAN } from './kit.ts';
import { C, G3 } from './helpers-op07-ind-g3.ts';
import type { PlayerSpec } from '@optcg/engine';

function game(
  characters: (string | { card: string; rested?: boolean })[],
  myDon = 3,
  oppDon = 5,
  p1: Partial<PlayerSpec> = {},
) {
  return theirTurn(
    side(G3.foxyLeader, PURPLE, { characters, costArea: { active: myDon, rested: 0 }, ...p1 }),
    side(G3.luffy, RED, {
      hand: [G3.tenFinger, G3.barrier],
      costArea: { active: oppDon, rested: 0 },
    }),
  );
}

/** p2 casts OP18-115 Ten Finger Pistol at `card` (cost 5 or less), if it is offered. */
function ko(g: ReturnType<typeof game>, cardId: string) {
  play(g, g.find('p2', 'hand', G3.tenFinger));
  const target = g.zone('p1', 'characters').find((c) => c.card === cardId)!.instance;
  chooseIfAsked(g, [target]);
}

describe('OP07-069 Pickles: Foxy Pirates Characters cannot be K.O.’d by effects while my DON!! <= the opponent’s', () => {
  it('happy path (3 vs 5): another Foxy Pirates Character survives an opposing K.O. effect', () => {
    const g = game([C.pickles, G3.komei]);
    ko(g, G3.komei);
    expect(sortedIds(g, 'p1', 'characters')).toEqual([C.pickles, G3.komei].sort());
    expect(sortedIds(g, 'p1', 'trash')).toEqual([]);
  });

  it('equal DON!! (5 vs 5) still protects', () => {
    const g = game([C.pickles, G3.komei], 5, 5);
    ko(g, G3.komei);
    expect(sortedIds(g, 'p1', 'characters')).toEqual([C.pickles, G3.komei].sort());
  });

  it('condition off (6 vs 5): the same Character is K.O.’d', () => {
    const g = game([C.pickles, G3.komei], 6, 5);
    ko(g, G3.komei);
    expect(sortedIds(g, 'p1', 'characters')).toEqual([C.pickles]);
    expect(sortedIds(g, 'p1', 'trash')).toEqual([G3.komei]);
  });

  it('"other than [Pickles]": Pickles himself (cost 3) can be K.O.’d by the effect', () => {
    const g = game([C.pickles, G3.komei]);
    ko(g, C.pickles);
    expect(sortedIds(g, 'p1', 'trash')).toEqual([C.pickles]);
  });

  it('only [Foxy Pirates] type: a Character of another type is K.O.’d', () => {
    const g = game([C.pickles, VAN.marco]);
    ko(g, VAN.marco);
    expect(sortedIds(g, 'p1', 'trash')).toEqual([VAN.marco]);
  });

  it('"by your opponent’s effects" only: a K.O. in battle still works', () => {
    const g = theirTurn(
      side(G3.foxyLeader, PURPLE, {
        characters: [C.pickles, { card: G3.komei, rested: true }],
        costArea: { active: 3, rested: 0 },
      }),
      side(G3.luffy, RED, { characters: [VAN.littleOars], costArea: { active: 5, rested: 0 } }),
    );
    attack(g, g.find('p2', 'characters', VAN.littleOars), g.find('p1', 'characters', G3.komei));
    passBlock(g);
    act(g, { type: 'endCounter' });
    expect(sortedIds(g, 'p1', 'trash')).toEqual([G3.komei]);
  });

  it('only K.O.: another removal effect (place at the bottom of the deck) still works on the protected Character', () => {
    const g = game([C.pickles, G3.komei]);
    play(g, g.find('p2', 'hand', G3.barrier));
    chooseIfAsked(g, [g.find('p1', 'characters', G3.komei)]);
    expect(sortedIds(g, 'p1', 'characters')).toEqual([C.pickles]);
  });

  it('without Pickles on the field, a Foxy Pirates Character is not protected', () => {
    const g = game([G3.komei]);
    ko(g, G3.komei);
    expect(sortedIds(g, 'p1', 'trash')).toEqual([G3.komei]);
  });
});
