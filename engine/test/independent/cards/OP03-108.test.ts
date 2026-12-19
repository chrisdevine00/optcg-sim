/**
 * OP03-108 Charlotte Cracker (Yellow Character, cost 4, 5000, Counter +1000, <Slash>, {Big Mom Pirates}).
 * "[DON!! x1] If you have less Life cards than your opponent, this Character gains [Double Attack]
 *  and +1000 power."
 * "[Trigger] You may trash 1 card from your hand: Play this card."
 * Official Q&A (OP03-108): if the Life counts become equal after the first of two damage, the
 * [Double Attack] and +1000 are lost, but the next damage is still processed.
 * The given DON!! itself adds +1000 power on its controller's turn only.
 */
import { describe, expect, it } from 'vitest';
import type { TestGame } from '../../fixtures/index.ts';
import {
  attackLeader,
  canTrigger,
  chars,
  count,
  drive,
  fireTrigger,
  hand,
  hasKeyword,
  mine,
  noDefence,
  power,
  skipTrigger,
  theirs,
  trash,
  triggerHit,
  V,
} from './helpers-op03-ind-g5.ts';

const CR = 'OP03-108';
const lifeOf = (n: number) => Array(n).fill(V.gordon);

function game(don: number, mylife: number, theirlife: number) {
  return mine(
    { characters: [{ card: CR, don }], life: lifeOf(mylife) },
    { life: lifeOf(theirlife) },
  );
}
const cr = (g: TestGame) => g.find('p1', 'characters', CR);

describe('OP03-108 Charlotte Cracker: [DON!! x1] fewer Life: [Double Attack] and +1000; [Trigger] trash 1: Play', () => {
  it('1 DON!! and fewer Life (3 vs 4): +1000 and [Double Attack] (5000 + 1000 DON!! + 1000 = 7000)', () => {
    const g = game(1, 3, 4);
    expect(power(g, cr(g))).toBe(7000);
    expect(hasKeyword(g, cr(g), 'Double Attack')).toBe(true);
  });

  it('equal Life (4 vs 4): no bonus and no [Double Attack]', () => {
    const g = game(1, 4, 4);
    expect(power(g, cr(g))).toBe(6000);
    expect(hasKeyword(g, cr(g), 'Double Attack')).toBe(false);
  });

  it('more Life than the opponent (4 vs 3): no bonus', () => {
    const g = game(1, 4, 3);
    expect(power(g, cr(g))).toBe(6000);
    expect(hasKeyword(g, cr(g), 'Double Attack')).toBe(false);
  });

  it('without a DON!! given, fewer Life gives nothing (5000, no [Double Attack])', () => {
    const g = game(0, 3, 4);
    expect(power(g, cr(g))).toBe(5000);
    expect(hasKeyword(g, cr(g), 'Double Attack')).toBe(false);
  });

  it('[Double Attack] in play: an unblocked hit on the Leader takes 2 Life', () => {
    const g = game(1, 3, 4);
    attackLeader(g, cr(g));
    noDefence(g);
    expect(count(g, 'p2', 'life')).toBe(2);
  });

  it('without the condition an unblocked hit takes only 1 Life', () => {
    const g = game(1, 4, 4);
    attackLeader(g, cr(g));
    noDefence(g);
    expect(count(g, 'p2', 'life')).toBe(3);
  });

  it('Q&A: Life becomes equal after the first damage: the second damage is still dealt (3 -> 1)', () => {
    const g = game(1, 2, 3);
    attackLeader(g, cr(g));
    noDefence(g);
    expect(count(g, 'p2', 'life')).toBe(1);
  });

  it('the condition is checked on the opponent’s turn too: +1000 and [Double Attack], but no DON!! bonus', () => {
    const g = theirs({ characters: [{ card: CR, don: 1 }], life: lifeOf(3) }, { life: lifeOf(4) });
    const c = g.find('p1', 'characters', CR);
    expect(power(g, c)).toBe(6000);
    expect(hasKeyword(g, c, 'Double Attack')).toBe(true);
  });

  it('[Trigger] paying 1 hand card plays Cracker', () => {
    const g = triggerHit({ life: [CR, V.gordon, V.gordon], hand: [V.c3] });
    expect(canTrigger(g)).toBe(true);
    fireTrigger(g);
    drive(g, 'p1');
    expect(chars(g)).toEqual([CR]);
    expect(trash(g)).toEqual([V.c3]);
  });

  it('[Trigger] declined: Cracker goes to the hand', () => {
    const g = triggerHit({ life: [CR, V.gordon, V.gordon], hand: [V.c3] });
    skipTrigger(g);
    expect(hand(g).sort()).toEqual([CR, V.c3].sort());
    expect(chars(g)).toEqual([]);
  });

  it('[Trigger] with no card in hand: the cost cannot be paid, so it is not played', () => {
    const g = triggerHit({ life: [CR, V.gordon, V.gordon], hand: [] });
    if (canTrigger(g)) {
      fireTrigger(g);
      drive(g, 'p1');
    } else skipTrigger(g);
    expect(chars(g)).toEqual([]);
  });
});
