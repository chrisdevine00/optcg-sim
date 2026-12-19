/**
 * OP03-121 Thunder Bolt (Yellow Event, cost 2, {The Four Emperors}/{Big Mom Pirates}).
 * "[Main] You may trash 1 card from the top of your Life cards: K.O. up to 1 of your opponent's
 *  Characters with a cost of 5 or less."
 * "[Trigger] K.O. up to 1 of your opponent's Characters with a cost of 5 or less."
 * Opponent scenery: V.c5 Kingdew (cost 5), V.c6 Thatch (cost 6), V.c3 Marco (cost 3).
 */
import { describe, expect, it } from 'vitest';
import { play } from '../helpers.ts';
import {
  canTrigger,
  chars,
  chooseNone,
  count,
  drive,
  fireTrigger,
  hand,
  lifeCards,
  mine,
  offeredCards,
  script,
  skipTrigger,
  trash,
  triggerHit,
  V,
} from './helpers-op03-ind-g5.ts';
import { choose } from './kit.ts';

const TB = 'OP03-121';
const LIFE = [V.komachiyo, V.c2, V.c3];

function game(p1: object = {}) {
  const g = mine(
    { hand: [TB], life: LIFE, characters: [V.c4], ...p1 },
    { characters: [V.c5, V.c6, V.c3] },
  );
  play(g, g.find('p1', 'hand', TB));
  return g;
}

describe('OP03-121 Thunder Bolt: [Main] trash top Life: K.O. cost 5 or less; [Trigger] K.O. cost 5 or less', () => {
  it('pays with the top Life card: it is trashed and the target Character (cost 5) is K.O.’d', () => {
    const g = game();
    script(g, 'p1', ['yes']);
    choose(g, [g.find('p2', 'characters', V.c5)]);
    expect(trash(g)).toContain(V.komachiyo);
    expect(lifeCards(g)).toEqual([V.c2, V.c3]);
    expect(chars(g, 'p2').sort()).toEqual([V.c6, V.c3].sort());
  });

  it('offers cost 5 and cost 3 Characters but not cost 6, and not own Characters', () => {
    const g = game();
    script(g, 'p1', ['yes']);
    expect(offeredCards(g)).toEqual([V.c3, V.c5].sort());
  });

  it('the Life card is trashed, not added to the hand', () => {
    const g = game();
    script(g, 'p1', ['yes']);
    choose(g, [g.find('p2', 'characters', V.c5)]);
    expect(hand(g)).toEqual([]);
  });

  it('"You may": declining the cost keeps all Life and K.O.s nothing', () => {
    const g = game();
    script(g, 'p1', ['no']);
    expect(count(g, 'p1', 'life')).toBe(3);
    expect(chars(g, 'p2')).toHaveLength(3);
  });

  it('no Life cards: the cost cannot be paid, nothing is K.O.’d', () => {
    const g = game({ life: [] });
    drive(g, 'p1');
    expect(chars(g, 'p2')).toHaveLength(3);
  });

  it('"up to 1": paying and choosing no target still trashes the Life card', () => {
    const g = game();
    script(g, 'p1', ['yes']);
    chooseNone(g);
    expect(count(g, 'p1', 'life')).toBe(2);
    expect(chars(g, 'p2')).toHaveLength(3);
  });

  it('[Trigger] K.O.s a cost 5 Character with no cost: no Life card is trashed beyond the damage', () => {
    const g = triggerHit({ life: [TB, V.komachiyo, V.c2] }, { characters: [V.c5, V.c6] });
    expect(canTrigger(g)).toBe(true);
    fireTrigger(g);
    choose(g, [g.find('p2', 'characters', V.c5)]);
    expect(chars(g, 'p2')).toEqual([V.c6]);
    expect(count(g, 'p1', 'life')).toBe(2);
  });

  it('[Trigger] does not offer a cost 6 Character', () => {
    const g = triggerHit({ life: [TB, V.komachiyo, V.c2] }, { characters: [V.c6, V.c3] });
    fireTrigger(g);
    expect(offeredCards(g)).toEqual([V.c3]);
  });

  it('[Trigger] declined: the Event goes to the hand', () => {
    const g = triggerHit({ life: [TB, V.komachiyo, V.c2] }, { characters: [V.c5] });
    skipTrigger(g);
    expect(hand(g)).toContain(TB);
    expect(chars(g, 'p2')).toEqual([V.c5]);
  });
});
