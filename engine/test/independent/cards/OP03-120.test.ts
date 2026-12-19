/**
 * OP03-120 Tropical Torment (Yellow Event, cost 3, {Big Mom Pirates}).
 * "[Main] If your opponent has 4 or more Life cards, trash up to 1 card from the top of your
 *  opponent's Life cards."
 * "[Trigger] Activate this card's [Main] effect."
 */
import { describe, expect, it } from 'vitest';
import { play } from '../helpers.ts';
import {
  canTrigger,
  count,
  donOf,
  drive,
  fireTrigger,
  hand,
  lifeCards,
  mine,
  skipTrigger,
  trash,
  triggerHit,
  V,
} from './helpers-op03-ind-g5.ts';

const TT = 'OP03-120';
const P2LIFE = [V.c3, V.c4, V.c5, V.c6, V.c7];

function game(theirlife: string[]) {
  const g = mine({ hand: [TT] }, { life: theirlife });
  play(g, g.find('p1', 'hand', TT));
  drive(g, 'p1');
  return g;
}

describe('OP03-120 Tropical Torment: [Main] opponent has 4+ Life: trash 1 from the top of their Life', () => {
  it('opponent has 4 Life (boundary): the top card is trashed', () => {
    const g = game(P2LIFE.slice(0, 4));
    expect(lifeCards(g, 'p2')).toEqual(P2LIFE.slice(1, 4));
    expect(trash(g, 'p2')).toEqual([V.c3]);
  });

  it('opponent has 5 Life: only 1 card is trashed', () => {
    const g = game(P2LIFE);
    expect(count(g, 'p2', 'life')).toBe(4);
  });

  it('opponent has 3 Life: nothing is trashed', () => {
    const g = game(P2LIFE.slice(0, 3));
    expect(count(g, 'p2', 'life')).toBe(3);
    expect(trash(g, 'p2')).toEqual([]);
  });

  it('opponent has 0 Life: nothing happens', () => {
    const g = game([]);
    expect(count(g, 'p2', 'life')).toBe(0);
  });

  it('the Life card is trashed, not added to the opponent’s hand', () => {
    const g = game(P2LIFE.slice(0, 4));
    expect(hand(g, 'p2')).toEqual([]);
  });

  it('your own Life is untouched', () => {
    const g = mine({ hand: [TT], life: [V.komachiyo, V.c2] }, { life: P2LIFE });
    play(g, g.find('p1', 'hand', TT));
    drive(g, 'p1');
    expect(lifeCards(g)).toEqual([V.komachiyo, V.c2]);
  });

  it('the Event costs 3 DON!! and goes to the trash', () => {
    const g = game(P2LIFE);
    expect(donOf(g, 'p1').rested).toBe(3);
    expect(trash(g)).toEqual([TT]);
  });

  it('[Trigger] activates the [Main]: with the opponent at 4 Life, their top Life card is trashed', () => {
    const g = triggerHit({ life: [TT, V.gordon, V.gordon] }, { life: P2LIFE.slice(0, 4) });
    expect(canTrigger(g)).toBe(true);
    fireTrigger(g);
    drive(g, 'p1');
    expect(lifeCards(g, 'p2')).toEqual(P2LIFE.slice(1, 4));
  });

  it('[Trigger] with the opponent at 3 Life: nothing is trashed', () => {
    const g = triggerHit({ life: [TT, V.gordon, V.gordon] }, { life: P2LIFE.slice(0, 3) });
    fireTrigger(g);
    drive(g, 'p1');
    expect(count(g, 'p2', 'life')).toBe(3);
  });

  it('[Trigger] declined: the Event goes to the hand and nothing is trashed', () => {
    const g = triggerHit({ life: [TT, V.gordon, V.gordon] }, { life: P2LIFE });
    skipTrigger(g);
    expect(hand(g)).toContain(TT);
    expect(count(g, 'p2', 'life')).toBe(5);
  });
});
