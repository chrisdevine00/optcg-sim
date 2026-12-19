/**
 * OP06-097 Negative Hollow (Black Event, cost 2, {Thriller Bark Pirates}).
 * Text: "[Main] Trash 1 card from your opponent's hand.   [Trigger] Activate this card's [Main] effect."
 * Rules: the opponent chooses which card of their own hand goes (a hand is hidden; the owner picks), "1" is exact.
 */
import { describe, expect, it } from 'vitest';
import {
  C,
  mine,
  theirs,
  zone,
  n,
  mainEvent,
  kind,
  hitAndTrigger,
  drive,
} from './helpers-op06-ind-g4.ts';

const HOL = 'OP06-097';

describe("OP06-097 Negative Hollow: trash 1 card from the opponent's hand", () => {
  it("[Main]: one card of the opponent's hand is trashed (the player blind-picks, official ST10/OP17 Q&A; no choice is asked of the opponent)", () => {
    const g = mine({ hand: [HOL, C.c1] }, { hand: [C.c2, C.c3, C.c4] });
    mainEvent(g, g.find('p1', 'hand', HOL));
    expect(kind(g)).toBe('main');
    expect(g.decider).toBe('p1');
    expect(n(g, 'p2', 'hand')).toBe(2);
    expect(n(g, 'p2', 'trash')).toBe(1);
    expect([C.c2, C.c3, C.c4]).toContain(zone(g, 'p2', 'trash')[0]);
  });

  it('exactly 1 card is trashed (not more)', () => {
    const g = mine({ hand: [HOL] }, { hand: [C.c2, C.c3, C.c4] });
    mainEvent(g, g.find('p1', 'hand', HOL));
    drive(g, 'p2');
    expect(n(g, 'p2', 'hand')).toBe(2);
    expect(n(g, 'p2', 'trash')).toBe(1);
  });

  it('opponent with one card: that card is trashed', () => {
    const g = mine({ hand: [HOL] }, { hand: [C.c5] });
    mainEvent(g, g.find('p1', 'hand', HOL));
    drive(g, 'p2');
    expect(zone(g, 'p2', 'hand')).toEqual([]);
    expect(zone(g, 'p2', 'trash')).toEqual([C.c5]);
  });

  it('opponent with an empty hand: nothing happens and the Event still resolves', () => {
    const g = mine({ hand: [HOL] }, { hand: [] });
    mainEvent(g, g.find('p1', 'hand', HOL));
    expect(n(g, 'p2', 'trash')).toBe(0);
    expect(zone(g, 'p1', 'trash')).toEqual([HOL]);
    expect(kind(g)).toBe('main');
  });

  it('our own hand is untouched', () => {
    const g = mine({ hand: [HOL, C.c1, C.c2] }, { hand: [C.c3] });
    mainEvent(g, g.find('p1', 'hand', HOL));
    drive(g, 'p2');
    expect(zone(g, 'p1', 'hand').sort()).toEqual([C.c1, C.c2].sort());
  });

  it('the Event goes to our trash after it is played', () => {
    const g = mine({ hand: [HOL] }, { hand: [C.c3] });
    mainEvent(g, g.find('p1', 'hand', HOL));
    drive(g, 'p2');
    expect(zone(g, 'p1', 'trash')).toEqual([HOL]);
  });

  it("[Trigger]: activating it from Life trashes 1 card from the attacker's hand", () => {
    const g = theirs({ life: [HOL, C.c1, C.c2, C.c3] }, { hand: [C.c4, C.c5] });
    hitAndTrigger(g, g.leader('p2'), g.leader('p1'), true);
    drive(g, 'p1');
    drive(g, 'p2');
    expect(n(g, 'p2', 'hand')).toBe(1);
    expect(n(g, 'p2', 'trash')).toBe(1);
    expect(zone(g, 'p1', 'trash')).toContain(HOL);
  });

  it('[Trigger] declined: the Event goes to the hand and the opponent keeps their cards', () => {
    const g = theirs({ life: [HOL, C.c1, C.c2, C.c3] }, { hand: [C.c4, C.c5] });
    hitAndTrigger(g, g.leader('p2'), g.leader('p1'), false);
    expect(n(g, 'p2', 'hand')).toBe(2);
    expect(zone(g, 'p1', 'hand')).toEqual([HOL]);
  });
});
