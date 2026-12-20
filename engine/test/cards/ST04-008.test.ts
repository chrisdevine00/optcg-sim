/** ST04-008 Jack. QA-ST01-04 Q58, Q59 (ledger numbers; the PDF text is displaced by one row). */
import { describe, expect, it } from 'vitest';
import { addMost, canAccept } from './helpers-a10g3.ts';
import {
  accept,
  decline,
  don,
  expectDecision,
  hand,
  mk,
  pick,
  play,
  trash,
  V,
} from './helpers-st0109g3.ts';
import { dec } from './helpers.ts';

const ID = 'ST04-008';
const start = (active = 6, handCards: string[] = [ID, V.c1, V.c2]) =>
  mk({ hand: handCards, costArea: { active, rested: 0 } });

describe('ST04-008 Jack', () => {
  it('[On Play] trash 1 card from your hand: adds 1 DON!! from the DON!! deck as active', () => {
    const g = start();
    play(g, ID);
    accept(g);
    pick(g, [g.find('p1', 'hand', V.c1)]);
    addMost(g);
    expect(trash(g, 'p1')).toEqual([V.c1]);
    expect(don(g, 'p1')).toMatchObject({ active: 4, rested: 3, deck: 3 });
  });

  it('the cost is optional: declining trashes nothing and adds nothing', () => {
    const g = start();
    play(g, ID);
    decline(g);
    expect(hand(g, 'p1')).toEqual([V.c1, V.c2]);
    expect(don(g, 'p1')).toMatchObject({ active: 3, rested: 3, deck: 4 });
  });

  it('Q59: with no other card in hand the [On Play] cannot be activated', () => {
    const g = start(6, [ID]);
    play(g, ID);
    if (dec(g)?.kind === 'optional') {
      expect(canAccept(g)).toBe(false);
      decline(g);
    }
    expect(don(g, 'p1')).toMatchObject({ active: 3, rested: 3, deck: 4 });
    expectDecision(g, 'main');
  });

  it('Q58: with an empty DON!! deck the cost is still paid, nothing is added', () => {
    const g = start(10);
    play(g, ID);
    accept(g);
    pick(g, [g.find('p1', 'hand', V.c1)]);
    expect(trash(g, 'p1')).toEqual([V.c1]);
    expect(don(g, 'p1')).toMatchObject({ active: 7, rested: 3, deck: 0 });
  });
});
