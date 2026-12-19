/**
 * OP03-100 Kingbaum (Yellow Character, cost 3, 5000, <Strike>, {Big Mom Pirates}/{Homies}).
 * "[Trigger] You may trash 1 card from the top or bottom of your Life cards: Play this card."
 * Official Q&A: if this card is my only Life card, I cannot trash it to pay the cost (Q on OP03-100).
 */
import { describe, expect, it } from 'vitest';
import {
  canTrigger,
  chars,
  count,
  drive,
  fireTrigger,
  hand,
  lifeCards,
  skipTrigger,
  trash,
  triggerHit,
  V,
} from './helpers-op03-ind-g5.ts';

const KB = 'OP03-100';

/** p1's Life, top first: Kingbaum, then two distinct cards. The Leader takes Kingbaum. */
function hit(life: string[] = [KB, V.komachiyo, V.c3]) {
  return triggerHit({ life, hand: [V.gordon] });
}

describe('OP03-100 Kingbaum: [Trigger] trash top or bottom Life: Play this card', () => {
  it('the Trigger is offered when it is the Life card taken as damage', () => {
    const g = hit();
    expect(canTrigger(g)).toBe(true);
  });

  it('paying with the top Life card: Kingbaum is played and the top remaining Life card is trashed', () => {
    const g = hit();
    fireTrigger(g);
    drive(g, 'p1', { option: 'top' });
    expect(chars(g)).toEqual([KB]);
    expect(trash(g)).toEqual([V.komachiyo]);
    expect(lifeCards(g)).toEqual([V.c3]);
  });

  it('paying with the bottom Life card: the bottom card is trashed instead', () => {
    const g = hit();
    fireTrigger(g);
    drive(g, 'p1', { option: 'bottom' });
    expect(chars(g)).toEqual([KB]);
    expect(trash(g)).toEqual([V.c3]);
    expect(lifeCards(g)).toEqual([V.komachiyo]);
  });

  it('the played Kingbaum is a 5000 power Character and nothing is added to the hand', () => {
    const g = hit();
    fireTrigger(g);
    drive(g, 'p1');
    const kb = g.find('p1', 'characters', KB);
    expect(g.card(kb).card).toBe(KB);
    expect(hand(g)).toEqual([V.gordon]);
  });

  it('declining the Trigger: Kingbaum goes to the hand and no Life card is trashed', () => {
    const g = hit();
    skipTrigger(g);
    expect(hand(g).sort()).toEqual([KB, V.gordon].sort());
    expect(chars(g)).toEqual([]);
    expect(count(g, 'p1', 'life')).toBe(2);
    expect(trash(g)).toEqual([]);
  });

  it('the damage still counts: 3 Life, 1 taken as damage and 1 trashed as the cost leaves 1', () => {
    const g = hit();
    fireTrigger(g);
    drive(g, 'p1');
    expect(count(g, 'p1', 'life')).toBe(1);
  });

  it('Q&A: with Kingbaum as the only Life card, the cost cannot be paid: the Trigger is not offered and it is not played', () => {
    const g = hit([KB]);
    expect(canTrigger(g)).toBe(false);
    skipTrigger(g);
    expect(chars(g)).toEqual([]);
    expect(hand(g).sort()).toEqual([KB, V.gordon].sort());
    expect(count(g, 'p1', 'life')).toBe(0);
  });

  it('with exactly one other Life card the cost can be paid (that card is trashed)', () => {
    const g = hit([KB, V.komachiyo]);
    fireTrigger(g);
    drive(g, 'p1');
    expect(chars(g)).toEqual([KB]);
    expect(trash(g)).toEqual([V.komachiyo]);
    expect(count(g, 'p1', 'life')).toBe(0);
  });

  it('a Life card trashed as the cost is not added to the hand', () => {
    const g = hit();
    fireTrigger(g);
    drive(g, 'p1', { option: 'top' });
    expect(hand(g)).toEqual([V.gordon]);
  });
});
