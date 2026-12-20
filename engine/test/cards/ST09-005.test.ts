/** ST09-005 Kouzuki Oden. */
import { describe, expect, it } from 'vitest';
import { koBy } from './helpers-w3s.ts';
import {
  accept,
  attack,
  declineTriggers,
  decline,
  dn,
  game,
  mk,
  pick,
  V,
} from './helpers-st0109g6.ts';
import { endCounter, expectDecision, hand, passBlock, trash } from './helpers.ts';

const ID = 'ST09-005';
const lifeIds = (g: ReturnType<typeof mk>) => g.zone('p1', 'life').map((c) => c.card);
const start = (handCards: string[] = [V.c1, V.c2, V.c3], extra = {}) =>
  mk({ characters: [ID], hand: handCards, deck: [V.c4, V.c5], life: [V.c6, V.c7], ...extra });

describe('ST09-005 Kouzuki Oden', () => {
  it('[DON!! x1]: with a DON!! given it has [Double Attack] (and not without)', () => {
    const a = mk({ characters: [{ card: ID, don: 1 }], costArea: dn(5) });
    expect(a.card(a.find('p1', 'characters', ID)).keywords).toContain('Double Attack');
    const b = mk({ characters: [{ card: ID, don: 0 }], costArea: dn(5) });
    expect(b.card(b.find('p1', 'characters', ID)).keywords).not.toContain('Double Attack');
  });

  it('with [Double Attack] a Leader hit takes 2 damage', () => {
    const g = game(
      { leader: 'ST04-001', characters: [{ card: ID, don: 1 }], costArea: dn(5) },
      { leader: 'ST03-001', life: [V.c3, V.c3, V.c3] },
    );
    attack(g, g.find('p1', 'characters', ID));
    passBlock(g);
    endCounter(g);
    declineTriggers(g);
    expect(g.life('p2')).toBe(1);
  });

  it('[On K.O.] trash 2 cards from your hand: add the top deck card to the top of your Life', () => {
    const g = start();
    koBy(g, 'p1', ID, 'p2');
    accept(g);
    pick(g, [g.find('p1', 'hand', V.c1), g.find('p1', 'hand', V.c2)]);
    accept(g);
    expect(trash(g, 'p1')).toEqual(expect.arrayContaining([V.c1, V.c2]));
    expect(hand(g, 'p1')).toEqual([V.c3]);
    expect(lifeIds(g)).toEqual([V.c4, V.c6, V.c7]);
    expect(g.zone('p1', 'life')[0]!.faceUp).toBe(false);
  });

  it('the cost may be declined: nothing is trashed or added', () => {
    const g = start();
    koBy(g, 'p1', ID, 'p2');
    decline(g);
    expect(hand(g, 'p1')).toHaveLength(3);
    expect(g.life('p1')).toBe(2);
  });

  it('with fewer than 2 cards in hand the cost cannot be accepted', () => {
    const g = start([V.c1]);
    koBy(g, 'p1', ID, 'p2');
    expect(g.legal().some((a) => a.type === 'optional' && a.accept)).toBe(false);
    decline(g);
    expectDecision(g, 'main', 'p1');
    expect(g.life('p1')).toBe(2);
    expect(hand(g, 'p1')).toEqual([V.c1]);
  });
});
