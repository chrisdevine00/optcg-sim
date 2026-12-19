/**
 * OP04-106 Charlotte Bavarois (Yellow Character, cost 3, 4000, Counter +1000, {Big Mom Pirates},
 * <Strike>).
 * "[DON!! x1] If you have less Life cards than your opponent, this Character gains +1000 power."
 * "[Trigger] You may trash 1 card from your hand: Play this card."
 * No official Q&A names this card.
 */
import { describe, expect, it } from 'vitest';
import {
  chars,
  fireTrigger,
  hand,
  kind,
  mine,
  payTriggerCost,
  skipTrigger,
  theirs,
  trash,
  triggerHit,
  triggerOffered,
  V,
} from './helpers-op04-ind-g5.ts';

const BAV = 'OP04-106';
const L = (n: number) => Array<string>(n).fill(V.gordon);

function power(p1life: number, p2life: number, don: number, mineTurn = false) {
  const p1 = { characters: [{ card: BAV, don }], life: L(p1life) };
  const p2 = { life: L(p2life) };
  const g = mineTurn ? mine(p1, p2) : theirs(p1, p2);
  return g.power(g.find('p1', 'characters', BAV));
}

describe('OP04-106 Charlotte Bavarois: [DON!! x1] +1000 with less Life than the opponent; [Trigger] trash 1: play', () => {
  it('1 DON!! and fewer Life (2 vs 4): 5000', () => {
    expect(power(2, 4, 1)).toBe(5000);
  });
  it('1 DON!! and 1 fewer Life (3 vs 4): 5000', () => {
    expect(power(3, 4, 1)).toBe(5000);
  });
  it('equal Life (4 vs 4): no bonus, 4000', () => {
    expect(power(4, 4, 1)).toBe(4000);
  });
  it('more Life (5 vs 3): no bonus, 4000', () => {
    expect(power(5, 3, 1)).toBe(4000);
  });
  it('fewer Life but no DON!! given: 4000 (opponent’s turn)', () => {
    expect(power(2, 4, 0)).toBe(4000);
  });
  it('2 DON!! given ("x1" is a minimum): the effect still adds +1000 only once', () => {
    expect(power(2, 4, 2)).toBe(5000);
  });
  it('on my own turn each DON!! given adds +1000 as well: 1 DON!! and fewer Life is 6000', () => {
    expect(power(2, 4, 1, true)).toBe(6000);
  });
  it('0 Life vs 1 Life counts as less', () => {
    expect(power(0, 1, 1)).toBe(5000);
  });

  it('[Trigger] paid: trash 1 card, Bavarois is played', () => {
    const g = triggerHit({ life: [BAV, V.gordon], hand: [V.c3] });
    fireTrigger(g);
    payTriggerCost(g, [g.find('p1', 'hand', V.c3)]);
    expect(chars(g)).toEqual([BAV]);
    expect(trash(g)).toEqual([V.c3]);
  });

  it('[Trigger] with an empty hand cannot be activated', () => {
    const g = triggerHit({ life: [BAV, V.gordon], hand: [] });
    expect(triggerOffered(g)).toBe(false);
    skipTrigger(g);
    expect(hand(g)).toEqual([BAV]);
    expect(kind(g)).toBe('main');
  });

  it('[Trigger] declined: Bavarois goes to hand', () => {
    const g = triggerHit({ life: [BAV, V.gordon], hand: [V.c3] });
    skipTrigger(g);
    expect(hand(g).sort()).toEqual([BAV, V.c3].sort());
    expect(trash(g)).toEqual([]);
  });
});
