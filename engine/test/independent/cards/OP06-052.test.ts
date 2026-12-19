/**
 * OP06-052 Tokikake (Character, Blue, cost 2, 3000, Counter +1000, type Navy).
 *
 * Card text: "[DON!! x1] If you have 4 or less cards in your hand, this Character cannot be K.O.'d
 * in battle."
 *
 * Rules: [DON!! xN] needs N or more DON!! given to this card (CR 8-3-2-5); the hand-size
 * condition is read continuously; the protection is only against K.O. in battle, not against
 * a K.O. by an effect (CR 8-3?).
 * Scenery: OP06-040 Shark Arrows (K.O. up to 2 rested Characters with cost 3 or less).
 */
import { describe, expect, it } from 'vitest';
import { act, attack, passBlock, play } from '../helpers.ts';
import { chooseIfAsked, kind, useCounter } from './kit.ts';
import { charsOf, handOf, SC, side, theirTurn, trashOf } from './helpers-op06-ind-g2.ts';
import type { PlayerSpec } from '@optcg/engine';

const TOKI = 'OP06-052';
const ARROWS = 'OP06-040';

/** p2's Hajrudin (6000) attacks the rested Tokikake (3000) of p1, who holds `hand` cards. */
function battle(don: number, hand: string[], p1: Partial<PlayerSpec> = {}) {
  const g = theirTurn(
    side(SC.luffy, SC.sunny, { hand, characters: [{ card: TOKI, rested: true, don }], ...p1 }),
    side(SC.croc, SC.c1, { characters: [SC.c4] }),
  );
  attack(g, g.find('p2', 'characters', SC.c4), g.find('p1', 'characters', TOKI));
  passBlock(g);
  return g;
}

const H = (n: number) => Array.from({ length: n }, () => SC.sunny);

describe("OP06-052 Tokikake: [DON!! x1] with 4 or less cards in hand, cannot be K.O.'d in battle", () => {
  it('happy path: 1 DON!!, 4 cards in hand: survives a stronger attacker', () => {
    const g = battle(1, H(4));
    act(g, { type: 'endCounter' });
    expect(charsOf(g)).toEqual([TOKI]);
    expect(trashOf(g)).toEqual([]);
  });

  it('with 0 cards in hand it is still protected', () => {
    const g = battle(1, []);
    expect(kind(g)).toBe('counter');
    act(g, { type: 'endCounter' });
    expect(charsOf(g)).toEqual([TOKI]);
  });

  it("with 5 cards in hand it is K.O.'d", () => {
    const g = battle(1, H(5));
    act(g, { type: 'endCounter' });
    expect(charsOf(g)).toEqual([]);
    expect(trashOf(g)).toEqual([TOKI]);
  });

  it("without DON!! given it is K.O.'d even with a small hand", () => {
    const g = battle(0, H(2));
    act(g, { type: 'endCounter' });
    expect(charsOf(g)).toEqual([]);
  });

  it('[DON!! x1] is "1 or more": with 2 DON!! given it is still protected', () => {
    const g = battle(2, H(3));
    act(g, { type: 'endCounter' });
    expect(charsOf(g)).toEqual([TOKI]);
  });

  it('the condition is live: using a Counter card from a hand of 5 leaves 4, so it is protected', () => {
    const g = battle(1, [SC.c1, ...H(4)]);
    // Counter +1000 on another card: the Counter Step uses a hand card, bringing the hand to 4.
    useCounter(g, g.find('p1', 'hand', SC.c1), g.leader('p1'));
    chooseIfAsked(g, [g.leader('p1')]);
    act(g, { type: 'endCounter' });
    expect(handOf(g)).toHaveLength(4);
    expect(charsOf(g)).toEqual([TOKI]);
  });

  it('it does not stop a K.O. by an effect (only K.O. in battle)', () => {
    const g = theirTurn(
      side(SC.luffy, SC.sunny, { hand: H(2), characters: [{ card: TOKI, rested: true, don: 1 }] }),
      side(SC.croc, SC.c1, { hand: [ARROWS], costArea: { active: 2, rested: 0 } }),
    );
    play(g, g.find('p2', 'hand', ARROWS));
    g.act({ type: 'pick', choice: g.find('p1', 'characters', TOKI) });
    if (kind(g) === 'choose') act(g, { type: 'done' });
    expect(charsOf(g)).toEqual([]);
    expect(trashOf(g)).toEqual([TOKI]);
  });

  it('the attacker is not hurt either: its 6000 simply fails to K.O.', () => {
    const g = battle(1, H(1));
    act(g, { type: 'endCounter' });
    expect(charsOf(g, 'p2')).toHaveLength(1);
  });

  it('stats: 3000 power', () => {
    const g = battle(1, H(1));
    expect(g.power(g.find('p1', 'characters', TOKI))).toBe(3000);
  });
});
