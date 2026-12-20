/** ST09-008 Shimotsuki Ushimaru. */
import { describe, expect, it } from 'vitest';
import {
  accept,
  attack,
  canPick,
  decline,
  dn,
  expectDecision,
  hand,
  mk,
  none,
  option,
  pick,
  V,
} from './helpers-st0109g6.ts';

const ID = 'ST09-008';
const WANO3 = 'ST09-012'; // yellow {Land of Wano}, cost 3
const WANO3B = 'ST09-009'; // yellow {Land of Wano}, cost 3
const NOT_WANO = 'ST09-004'; // yellow, cost 4, {The Four Emperors}
const NOT_YELLOW = 'P-008'; // green {Land of Wano}, cost 3
const WANO7 = 'ST09-005'; // yellow {Land of Wano}, cost 7
const start = (handCards: string[], life: string[] = [V.c1, V.c2, V.c3], don = 1) =>
  mk({ characters: [{ card: ID, don }], hand: handCards, life, costArea: dn(4) });
const me = (g: ReturnType<typeof start>) => g.find('p1', 'characters', ID);
const field = (g: ReturnType<typeof start>) => g.zone('p1', 'characters').map((c) => c.card);

describe('ST09-008 Shimotsuki Ushimaru', () => {
  it('[DON!! x1][When Attacking] add a Life card to your hand: play a yellow {Land of Wano} Character with a cost of 4 or less', () => {
    const g = start([WANO3, NOT_WANO, NOT_YELLOW, WANO7]);
    attack(g, me(g));
    accept(g);
    option(g, 'top');
    expect(g.life('p1')).toBe(2);
    expect(canPick(g, g.find('p1', 'hand', WANO3))).toBe(true);
    expect(canPick(g, g.find('p1', 'hand', NOT_WANO))).toBe(false);
    expect(canPick(g, g.find('p1', 'hand', NOT_YELLOW))).toBe(false);
    expect(canPick(g, g.find('p1', 'hand', WANO7))).toBe(false);
    pick(g, [g.find('p1', 'hand', WANO3)]);
    expect(field(g)).toEqual([ID, WANO3]);
    expect(hand(g, 'p1')).toContain(V.c1);
  });

  it('QA-ST09 Q3: the card just added from Life may be the one played', () => {
    const g = start([], [WANO3B, V.c2, V.c3]);
    attack(g, me(g));
    accept(g);
    option(g, 'top');
    expect(hand(g, 'p1')).toEqual([WANO3B]);
    expect(canPick(g, g.find('p1', 'hand', WANO3B))).toBe(true);
    pick(g, [g.find('p1', 'hand', WANO3B)]);
    expect(field(g)).toEqual([ID, WANO3B]);
    expect(hand(g, 'p1')).toEqual([]);
  });

  it('"up to 1": may play nothing (the Life card is still added to the hand)', () => {
    const g = start([WANO3]);
    attack(g, me(g));
    accept(g);
    option(g, 'bottom');
    none(g);
    expect(field(g)).toEqual([ID]);
    expect(hand(g, 'p1')).toContain(V.c3);
  });

  it('declining the cost plays nothing; with no Life the cost cannot be paid', () => {
    const g = start([WANO3]);
    attack(g, me(g));
    decline(g);
    expect(field(g)).toEqual([ID]);
    expect(g.life('p1')).toBe(3);
    const h = start([WANO3], []);
    attack(h, me(h));
    expect(h.legal().some((a) => a.type === 'optional')).toBe(false);
  });

  it('needs a DON!! given: without one the ability does not fire', () => {
    const g = start([WANO3], [V.c1, V.c2, V.c3], 0);
    attack(g, me(g));
    expect(g.legal().some((a) => a.type === 'optional')).toBe(false);
    expectDecision(g, 'block', 'p2');
  });
});
