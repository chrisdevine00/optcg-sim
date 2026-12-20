/**
 * ST03-010 Bartholomew Kuma (Character, Blue, cost 2, 3000, {Revolutionary Army}/{The Seven Warlords of the Sea}).
 * "[On Play] Look at 3 cards from the top of your deck and return them to the top or bottom of the
 * deck in any order. [Trigger] Play this card."
 * Official Q&A (ledger Q47, Q48): works with 2 or fewer cards in the deck; the 3 cards go all to
 * the top or all to the bottom, never split.
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  at,
  atMain,
  attack,
  chars,
  deck,
  hand,
  kind,
  orderAny,
  passBlock,
  placeAt,
  playFromHand,
  pos,
  decision,
  VN,
} from './helpers-st0109-ind-g2.ts';

const U = 'ST03-010';
const D = [VN.c1, VN.c2, VN.c3, VN.c4, VN.c5, VN.c6];

function play(d: string[]) {
  const g = pos({ hand: [U], deck: d });
  playFromHand(g, U);
  return g;
}

describe('ST03-010 Bartholomew Kuma', () => {
  it('[On Play]: asks whether the 3 looked-at cards go to the top or the bottom', () => {
    const g = play(D);
    expect(kind(g)).toBe('choose');
    expect(
      decision(g)
        ?.options?.map((o) => o.id)
        .sort(),
    ).toEqual(['bottom', 'top']);
  });

  it('all 3 to the bottom: the 4th card becomes the top of the deck', () => {
    const g = play(D);
    placeAt(g, 'bottom');
    orderAny(g);
    expect(deck(g).slice(0, 3)).toEqual(D.slice(3));
    expect(deck(g).slice(3).sort()).toEqual(D.slice(0, 3).sort());
  });

  it('all 3 on top: the same 3 cards stay on top and the rest follows unchanged', () => {
    const g = play(D);
    placeAt(g, 'top');
    orderAny(g);
    expect(deck(g).slice(0, 3).sort()).toEqual(D.slice(0, 3).sort());
    expect(deck(g).slice(3)).toEqual(D.slice(3));
  });

  it('"in any order": the engine lets me order the 3 cards', () => {
    const g = play(D);
    placeAt(g, 'top');
    expect(kind(g)).toBe('order');
    expect(g.legal().filter((a) => a.type === 'order')).toHaveLength(3);
  });

  it('it is not a draw: my hand stays empty and the deck keeps its size', () => {
    const g = play(D);
    placeAt(g, 'bottom');
    orderAny(g);
    expect(hand(g)).toEqual([]);
    expect(deck(g)).toHaveLength(6);
    expect(chars(g)).toEqual([U]);
  });

  it('(Q48) the 3 cards cannot be split: after top-or-bottom only the ordering remains', () => {
    const g = play(D);
    placeAt(g, 'bottom');
    orderAny(g);
    expect(atMain(g, 'p1')).toBe(true);
  });

  it('(Q47) with only 2 cards in the deck the effect still works and both are placed', () => {
    const g = play([VN.c1, VN.c2]);
    expect(kind(g)).toBe('choose');
    placeAt(g, 'bottom');
    orderAny(g);
    expect(deck(g).sort()).toEqual([VN.c1, VN.c2].sort());
    expect(atMain(g, 'p1')).toBe(true);
  });

  it('the opponent’s deck is untouched', () => {
    const g = pos({ hand: [U], deck: D }, { deck: [VN.c3, VN.c4] });
    playFromHand(g, U);
    placeAt(g, 'bottom');
    orderAny(g);
    expect(deck(g, 'p2')).toEqual([VN.c3, VN.c4]);
  });

  it('[Trigger] Play this card: revealed from Life, it is played and its [On Play] runs', () => {
    const g = pos({ life: [U, VN.c1, VN.c1], deck: D }, { characters: [VN.c4] }, 'p2');
    attack(g, at(g, 'p2', 'characters', VN.c4), g.leader('p1'));
    passBlock(g);
    act(g, { type: 'endCounter' });
    expect(kind(g)).toBe('trigger');
    act(g, { type: 'trigger', activate: true });
    expect(chars(g)).toEqual([U]);
    expect(kind(g)).toBe('choose');
    placeAt(g, 'bottom');
    orderAny(g);
    expect(deck(g).slice(0, 3)).toEqual(D.slice(3));
  });

  it('[Trigger] may be declined: Kuma goes to my hand and nothing else happens', () => {
    const g = pos({ life: [U, VN.c1, VN.c1], deck: D }, { characters: [VN.c4] }, 'p2');
    attack(g, at(g, 'p2', 'characters', VN.c4), g.leader('p1'));
    passBlock(g);
    act(g, { type: 'endCounter' });
    act(g, { type: 'trigger', activate: false });
    expect(hand(g)).toEqual([U]);
    expect(chars(g)).toEqual([]);
    expect(deck(g)).toEqual(D);
  });
});
