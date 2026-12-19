/**
 * OP07-042 Gecko Moria (Character, Blue, cost 5, 6000, types Seven Warlords / Thriller Bark Pirates).
 *
 * Card text: "[Once Per Turn] If your Leader has the [The Seven Warlords of the Sea] type and this
 * Character would be removed from the field by your opponent's effect, you may place 1 of your
 * Characters other than [Gecko Moria] at the bottom of the owner's deck instead."
 *
 * Rules: RL-31 (replacement effects; QA-OP07 OP07-042: the replacement cannot be used when there is
 * no other Character to bottom-deck). "Instead" replaces the removal, so Moria stays (CR 8-1-3-4).
 * A KO in battle is not removal "by an effect".
 */
import { describe, expect, it } from 'vitest';
import { act, attack, fill, noDefence, passBlock, play } from '../helpers.ts';
import {
  accept,
  canCounterWith,
  choiceCards,
  choose,
  chooseIfAsked,
  decline,
  offered,
  RED,
  side,
  sortedIds,
  theirTurn,
  useCounter,
  VAN,
  BLUE,
} from './kit.ts';
import { C, G3 } from './helpers-op07-ind-g3.ts';
import type { PlayerSpec } from '@optcg/engine';

function game(p1: Partial<PlayerSpec> = {}, leader: string = G3.warlordLeader, jets = 1) {
  return theirTurn(
    side(leader, BLUE, { characters: [C.moria42, VAN.mohji], life: fill(BLUE, 5), ...p1 }),
    side(G3.luffy, RED, {
      hand: Array.from({ length: jets }, () => G3.tenFinger),
      costArea: { active: 4 * jets, rested: 0 },
    }),
  );
}

/** p2 plays OP18-115 Ten Finger Pistol: [Main] K.O. up to 1 Character with cost 5 or less: Moria. */
function jet(g: ReturnType<typeof game>) {
  play(g, g.find('p2', 'hand', G3.tenFinger));
  choose(g, [g.find('p1', 'characters', C.moria42)]);
}

describe('OP07-042 Gecko Moria: replacement for removal by the opponent’s effect', () => {
  it('happy path: accepting places another Character at the bottom of the deck and Moria stays', () => {
    const g = game();
    jet(g);
    expect(offered(g, 'p1')).toBe(true);
    const mohji = g.find('p1', 'characters', VAN.mohji);
    accept(g);
    chooseIfAsked(g, [mohji]);
    expect(sortedIds(g, 'p1', 'characters')).toEqual([C.moria42]);
    expect(sortedIds(g, 'p1', 'trash')).toEqual([]);
    const deck = g.zone('p1', 'deck');
    expect(deck).toHaveLength(16);
    expect(deck[deck.length - 1]!.card).toBe(VAN.mohji);
  });

  it('"you may": declining lets the K.O. happen and the other Character stays', () => {
    const g = game();
    jet(g);
    decline(g);
    expect(sortedIds(g, 'p1', 'characters')).toEqual([VAN.mohji]);
    expect(sortedIds(g, 'p1', 'trash')).toEqual([C.moria42]);
  });

  it('condition: without a [The Seven Warlords of the Sea] Leader there is no replacement', () => {
    const g = game({}, G3.luffy);
    jet(g);
    expect(offered(g, 'p1')).toBe(false);
    expect(sortedIds(g, 'p1', 'trash')).toEqual([C.moria42]);
  });

  it('QA-OP07 OP07-042: with no other Character to place, the replacement cannot be used', () => {
    const g = game({ characters: [C.moria42] });
    jet(g);
    expect(offered(g, 'p1')).toBe(false);
    expect(sortedIds(g, 'p1', 'trash')).toEqual([C.moria42]);
  });

  it('"other than [Gecko Moria]": another Gecko Moria is not a legal choice, so alone it cannot pay', () => {
    const g = game({ characters: [C.moria42, G3.moriaVanilla] });
    jet(g);
    expect(offered(g, 'p1')).toBe(false);
    expect(sortedIds(g, 'p1', 'trash')).toEqual([C.moria42]);
  });

  it('"other than [Gecko Moria]": with a Gecko Moria and another Character, only the other is offered', () => {
    const g = game({ characters: [C.moria42, G3.moriaVanilla, VAN.mohji, VAN.komachiyo] });
    jet(g);
    accept(g);
    expect(choiceCards(g)).toEqual([VAN.komachiyo, VAN.mohji].sort());
  });

  it('[Once Per Turn]: the second removal in the same turn is not replaced', () => {
    const g = game({ characters: [C.moria42, VAN.mohji, VAN.komachiyo] }, G3.warlordLeader, 2);
    jet(g);
    accept(g);
    choose(g, [g.find('p1', 'characters', VAN.mohji)]);
    expect(sortedIds(g, 'p1', 'characters')).toEqual([C.moria42, VAN.komachiyo].sort());
    jet(g);
    expect(offered(g, 'p1')).toBe(false);
    expect(sortedIds(g, 'p1', 'trash')).toEqual([C.moria42]);
  });

  it('"by your opponent’s effect": a K.O. in battle is not replaced', () => {
    const g = theirTurn(
      side(G3.warlordLeader, BLUE, { characters: [{ card: C.moria42, rested: true }, VAN.mohji] }),
      side(G3.luffy, RED, { characters: [VAN.littleOars] }),
    );
    attack(g, g.find('p2', 'characters', VAN.littleOars), g.find('p1', 'characters', C.moria42));
    passBlock(g);
    act(g, { type: 'endCounter' });
    expect(offered(g, 'p1')).toBe(false);
    expect(sortedIds(g, 'p1', 'trash')).toEqual([C.moria42]);
  });

  it('"by your opponent’s effect": the owner’s own effect returning Moria is not replaced', () => {
    const g = theirTurn(
      side(G3.warlordLeader, BLUE, {
        hand: [C.snakeDance],
        costArea: { active: 3, rested: 0 },
        characters: [C.moria42, VAN.mohji],
      }),
      side(G3.luffy, RED, { characters: [VAN.sai] }),
    );
    attack(g, g.find('p2', 'characters', VAN.sai), g.leader('p1'));
    passBlock(g);
    expect(canCounterWith(g, g.find('p1', 'hand', C.snakeDance))).toBe(true);
    useCounter(g, g.find('p1', 'hand', C.snakeDance), g.leader('p1'));
    choose(g, [g.leader('p1')]);
    choose(g, [g.find('p1', 'characters', C.moria42)]);
    expect(offered(g, 'p1')).toBe(false);
    expect(sortedIds(g, 'p1', 'hand')).toEqual([C.moria42]);
  });
});
