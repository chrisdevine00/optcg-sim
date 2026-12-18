/**
 * OP08-117 Burn Blade (Yellow Event, cost 5, {Sky Island}/{Shandian Warrior}).
 * "[Main] You may trash 1 card from the top of your Life cards: K.O. up to 1 of your opponent's
 *  Characters with a cost of 7 or less."
 * "[Trigger] You may add 1 card from the top of your Life cards to your hand: Add up to 1 card from
 *  your hand to the top of your Life cards."
 */
import { describe, expect, it } from 'vitest';
import { act, play } from '../helpers.ts';
import {
  chars,
  choices,
  count,
  drive,
  hand,
  kind,
  lifeCards,
  mine,
  offeredCards,
  sorted,
  trash,
  triggerHit,
  V,
} from './helpers-op08-ind-g4.ts';

const BLADE = 'OP08-117';
const LIFE = [V.komachiyo, V.c1, V.c2, V.sunny];

function main(p2chars: string[], p1: object = {}) {
  const g = mine({ hand: [BLADE], life: LIFE, ...p1 }, { characters: p2chars });
  play(g, g.find('p1', 'hand', BLADE));
  return g;
}

describe('OP08-117 Burn Blade: [Main] trash top Life: K.O. cost 7 or less; [Trigger] top Life to hand: add a hand card to the top of Life', () => {
  it('trashes the top Life card (to the trash, not the hand) and K.O.s a cost 7 Character (boundary)', () => {
    const g = main([V.c7]);
    drive(g, 'p1', { want: [g.find('p2', 'characters', V.c7)] });
    expect(chars(g, 'p2')).toEqual([]);
    expect(lifeCards(g)).toEqual([V.c1, V.c2, V.sunny]);
    expect(trash(g)).toContain(V.komachiyo);
    expect(hand(g)).toEqual([]);
  });

  it('a cost 8 Character is not offered', () => {
    const g = main([V.c8, V.c6]);
    drive(g, 'p1', { stopAtTarget: true });
    expect(kind(g)).toBe('choose');
    expect(offeredCards(g)).toEqual([V.c6]);
  });

  it('declining the "you may": Life unchanged, nothing K.O.’d', () => {
    const g = main([V.c6]);
    act(g, { type: 'optional', accept: false });
    expect(count(g, 'p1', 'life')).toBe(4);
    expect(chars(g, 'p2')).toEqual([V.c6]);
  });

  it('no Life cards: the cost cannot be paid, nothing is K.O.’d', () => {
    const g = main([V.c6], { life: [] });
    drive(g, 'p1');
    expect(chars(g, 'p2')).toEqual([V.c6]);
  });

  it('"up to 1": may choose no target after paying', () => {
    const g = main([V.c6]);
    drive(g, 'p1', { want: [] });
    expect(chars(g, 'p2')).toEqual([V.c6]);
    expect(count(g, 'p1', 'life')).toBe(3);
  });

  it('only one Character is K.O.’d', () => {
    const g = main([V.c6, V.c7]);
    drive(g, 'p1', { want: [g.find('p2', 'characters', V.c6), g.find('p2', 'characters', V.c7)] });
    expect(chars(g, 'p2')).toHaveLength(1);
  });

  it('only opponent Characters are offered', () => {
    const g = mine({ hand: [BLADE], life: LIFE, characters: [V.c3] }, { characters: [V.c6] });
    play(g, g.find('p1', 'hand', BLADE));
    act(g, { type: 'optional', accept: true });
    expect(choices(g)).toEqual([g.find('p2', 'characters', V.c6)]);
    void sorted;
  });

  it('[Trigger]: the next Life card goes to the hand, then a hand card goes on top of Life (Life 4 -> 3 after the hit, 2 after taking, 3 after adding)', () => {
    const g = triggerHit({ life: [BLADE, V.komachiyo, V.c1, V.c2], hand: [V.c3] });
    expect(kind(g)).toBe('trigger');
    act(g, { type: 'trigger', activate: true });
    drive(g, 'p1', { want: [g.find('p1', 'hand', V.c3)] });
    expect(count(g, 'p1', 'life')).toBe(3);
    expect(lifeCards(g)[0]).toBe(V.c3);
    expect(hand(g)).toEqual([V.komachiyo]);
  });

  it('[Trigger]: the card added to Life goes face-down on top', () => {
    const g = triggerHit({ life: [BLADE, V.komachiyo, V.c1, V.c2], hand: [V.c3] });
    act(g, { type: 'trigger', activate: true });
    drive(g, 'p1', { want: [g.find('p1', 'hand', V.c3)] });
    expect(g.zone('p1', 'life')[0]!.faceUp).toBe(false);
  });

  it('[Trigger]: "up to 1", may add nothing (the Life card taken stays in the hand)', () => {
    const g = triggerHit({ life: [BLADE, V.komachiyo, V.c1, V.c2], hand: [V.c3] });
    act(g, { type: 'trigger', activate: true });
    drive(g, 'p1', { want: [] });
    expect(count(g, 'p1', 'life')).toBe(2);
    expect(hand(g).sort()).toEqual([V.c3, V.komachiyo].sort());
  });

  it('[Trigger]: with no Life left after the hit there is no Life card to add to the hand, so the effect does nothing', () => {
    const g = triggerHit({ life: [BLADE], hand: [V.c3] });
    expect(kind(g)).toBe('trigger');
    if (g.legal().some((a) => a.type === 'trigger' && a.activate)) {
      act(g, { type: 'trigger', activate: true });
      drive(g, 'p1');
    } else {
      act(g, { type: 'trigger', activate: false });
    }
    expect(count(g, 'p1', 'life')).toBe(0);
    expect(hand(g)).toContain(V.c3);
  });
});
