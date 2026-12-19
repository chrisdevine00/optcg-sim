/**
 * OP08-106 Nami (Yellow Character, cost 5, 5000, Counter +1000, {Straw Hat Crew}/{Egghead}).
 * "[On Play] You may trash 1 card with a [Trigger] from your hand: K.O. up to 1 of your opponent's
 *  Characters with a cost of 5 or less. Then, if you have 3 or less cards in your hand, draw 1 card."
 * "[Trigger] Activate this card's [On Play] effect."
 * Scenery: OP01-104 Speed has a [Trigger]; OP02-060/OP01-012/... are vanilla (no [Trigger]).
 */
import { describe, expect, it } from 'vitest';
import { act, play } from '../helpers.ts';
import {
  chars,
  deck,
  drive,
  hand,
  kind,
  mine,
  offeredCards,
  trash,
  triggerHit,
  V,
} from './helpers-op08-ind-g4.ts';

const NAMI = 'OP08-106';

function game(handExtra: string[], p2chars: string[] = [V.c5]) {
  const g = mine({ hand: [NAMI, ...handExtra] }, { characters: p2chars });
  play(g, g.find('p1', 'hand', NAMI));
  return g;
}

/** Accept the "you may", pay with Speed, stop at the target choice. */
function toTarget(g: ReturnType<typeof game>) {
  act(g, { type: 'optional', accept: true });
  drive(g, 'p1', { want: [g.find('p1', 'hand', V.speed)], stopAtTarget: true });
}

describe('OP08-106 Nami: [On Play] trash a [Trigger] card: K.O. cost 5 or less; then draw if 3 or fewer in hand; [Trigger] activate [On Play]', () => {
  it('only a card with a [Trigger] can pay the cost (vanilla cards are not offered)', () => {
    const g = game([V.speed, V.c1]);
    act(g, { type: 'optional', accept: true });
    expect(kind(g)).toBe('choose');
    expect(offeredCards(g)).toEqual([V.speed]);
  });

  it('K.O.s a cost 5 Character (boundary), and trashes the Speed card', () => {
    const g = game([V.speed]);
    toTarget(g);
    drive(g, 'p1', { want: [g.find('p2', 'characters', V.c5)] });
    expect(chars(g, 'p2')).toEqual([]);
    expect(trash(g)).toEqual([V.speed]);
  });

  it('a cost 6 Character is not offered', () => {
    const g = game([V.speed], [V.c6, V.c4]);
    toTarget(g);
    expect(offeredCards(g)).toEqual([V.c4]);
  });

  it('then draws 1 when the hand is 3 or fewer afterwards (hand 3 after the trash: boundary)', () => {
    const g = game([V.speed, V.c1, V.c2, V.c3]);
    toTarget(g);
    drive(g, 'p1', { want: [g.find('p2', 'characters', V.c5)] });
    expect(hand(g)).toHaveLength(4);
    expect(deck(g)).toHaveLength(14);
  });

  it('then does not draw when more than 3 cards remain in the hand (4 after the trash)', () => {
    const g = game([V.speed, V.c1, V.c2, V.c3, V.c4]);
    toTarget(g);
    drive(g, 'p1', { want: [g.find('p2', 'characters', V.c5)] });
    expect(hand(g)).toHaveLength(4);
    expect(deck(g)).toHaveLength(15);
  });

  it('a small hand: 1 card left after the trash, draws 1', () => {
    const g = game([V.speed, V.c1]);
    toTarget(g);
    drive(g, 'p1', { want: [g.find('p2', 'characters', V.c5)] });
    expect(hand(g)).toHaveLength(2);
    expect(deck(g)).toHaveLength(14);
  });

  it('no [Trigger] card in hand: the cost cannot be paid, nothing is K.O.’d and nothing is drawn', () => {
    const g = game([V.c1, V.c2]);
    drive(g, 'p1');
    expect(chars(g, 'p2')).toEqual([V.c5]);
    expect(deck(g)).toHaveLength(15);
    expect(hand(g)).toHaveLength(2);
  });

  it('declining the "you may": nothing is trashed, K.O.’d or drawn', () => {
    const g = game([V.speed]);
    act(g, { type: 'optional', accept: false });
    expect(trash(g)).toEqual([]);
    expect(chars(g, 'p2')).toEqual([V.c5]);
    expect(deck(g)).toHaveLength(15);
  });

  it('[Trigger]: activating it runs [On Play] (pay a [Trigger] card from hand, K.O.), Nami herself is not put on the field', () => {
    const g = triggerHit(
      { life: [NAMI, V.gordon, V.gordon, V.gordon], hand: [V.speed] },
      { characters: [V.c4] },
    );
    expect(kind(g)).toBe('trigger');
    act(g, { type: 'trigger', activate: true });
    drive(g, 'p1', { want: [g.find('p1', 'hand', V.speed), g.find('p2', 'characters', V.c4)] });
    expect(chars(g, 'p2')).toEqual([]);
    expect(chars(g)).toEqual([]);
    expect(trash(g)).toContain(V.speed);
    expect(trash(g)).toContain(NAMI);
  });
});
