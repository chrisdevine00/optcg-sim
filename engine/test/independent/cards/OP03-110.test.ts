/**
 * OP03-110 Charlotte Smoothie (Yellow Character, cost 4, 5000, Counter +1000, {Big Mom Pirates}).
 * "[When Attacking] You may add 1 card from the top or bottom of your Life cards to your hand: This
 *  Character gains +2000 power during this battle."
 * "[Trigger] You may trash 1 card from your hand: Play this card."
 */
import { describe, expect, it } from 'vitest';
import type { TestGame } from '../../fixtures/index.ts';
import {
  attack,
  attackLeader,
  canTrigger,
  chars,
  count,
  drive,
  fireTrigger,
  hand,
  lifeCards,
  mine,
  noDefence,
  power,
  script,
  skipTrigger,
  trash,
  triggerHit,
  V,
} from './helpers-op03-ind-g5.ts';

const SM = 'OP03-110';
const LIFE = [V.komachiyo, V.c2, V.c3, V.c4];

function game(p1: object = {}, p2: object = {}) {
  return mine({ characters: [SM], life: LIFE, ...p1 }, p2);
}
const sm = (g: TestGame) => g.find('p1', 'characters', SM);

describe('OP03-110 Charlotte Smoothie: [When Attacking] Life to hand: +2000; [Trigger] trash 1: Play', () => {
  it('adding the top Life card to the hand gives +2000 (7000) this battle', () => {
    const g = game();
    attackLeader(g, sm(g));
    script(g, 'p1', ['yes', 'top']);
    expect(power(g, sm(g))).toBe(7000);
    expect(hand(g)).toEqual([V.komachiyo]);
    expect(lifeCards(g)).toEqual([V.c2, V.c3, V.c4]);
  });

  it('adding the bottom Life card to the hand works the same', () => {
    const g = game();
    attackLeader(g, sm(g));
    script(g, 'p1', ['yes', 'bottom']);
    expect(power(g, sm(g))).toBe(7000);
    expect(hand(g)).toEqual([V.c4]);
    expect(lifeCards(g)).toEqual([V.komachiyo, V.c2, V.c3]);
  });

  it('"You may": declining keeps 5000 power and all Life cards', () => {
    const g = game();
    attackLeader(g, sm(g));
    script(g, 'p1', ['no']);
    expect(power(g, sm(g))).toBe(5000);
    expect(count(g, 'p1', 'life')).toBe(4);
    expect(hand(g)).toEqual([]);
  });

  it('no DON!! is needed to use it', () => {
    const g = game();
    attackLeader(g, sm(g));
    script(g, 'p1', ['yes', 'top']);
    expect(count(g, 'p1', 'life')).toBe(3);
  });

  it('no Life cards: no bonus, power stays 5000', () => {
    const g = game({ life: [] });
    attackLeader(g, sm(g));
    drive(g, 'p1');
    expect(power(g, sm(g))).toBe(5000);
  });

  it('the +2000 lasts only during this battle', () => {
    const g = game();
    attackLeader(g, sm(g));
    script(g, 'p1', ['yes', 'top']);
    noDefence(g);
    expect(power(g, sm(g))).toBe(5000);
  });

  it('the bonus decides a battle: 7000 K.O.s a rested 7000 Character, 5000 does not', () => {
    const target = { card: V.c5, rested: true };
    const g = game({}, { characters: [target] });
    attack(g, sm(g), g.find('p2', 'characters', V.c5));
    script(g, 'p1', ['yes', 'top']);
    noDefence(g);
    expect(chars(g, 'p2')).toEqual([]);
  });

  it('[Trigger] paying 1 hand card plays Smoothie', () => {
    const g = triggerHit({ life: [SM, V.gordon, V.gordon], hand: [V.c3] });
    fireTrigger(g);
    drive(g, 'p1');
    expect(chars(g)).toEqual([SM]);
    expect(trash(g)).toEqual([V.c3]);
  });

  it('[Trigger] declined: Smoothie goes to the hand', () => {
    const g = triggerHit({ life: [SM, V.gordon, V.gordon], hand: [V.c3] });
    skipTrigger(g);
    expect(hand(g).sort()).toEqual([SM, V.c3].sort());
    expect(chars(g)).toEqual([]);
  });

  it('[Trigger] with an empty hand cannot be paid: Smoothie is not played', () => {
    const g = triggerHit({ life: [SM, V.gordon, V.gordon], hand: [] });
    if (canTrigger(g)) {
      fireTrigger(g);
      drive(g, 'p1');
    } else skipTrigger(g);
    expect(chars(g)).toEqual([]);
  });
});
