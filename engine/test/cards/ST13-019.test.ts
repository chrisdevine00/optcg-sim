/** ST13-019 The Three Brothers' Bond (Event, cost 1). */
import { describe, expect, it } from 'vitest';
import {
  dec,
  hand,
  idsOf,
  mk,
  play,
  pick,
  trash,
  finishOrder,
  canPick,
  V,
} from './helpers-a09g4.ts';
import { lookTests } from './helpers-st13-look.ts';
import { triggerGame } from './helpers-w5c2.ts';

const ID = 'ST13-019';
const ACE2 = 'ST13-010';

lookTests((deck) => {
  const g = mk({ hand: [ID], deck, costArea: { active: 3, rested: 0 } }, {});
  play(g, ID);
  return g;
}, "ST13-019 The Three Brothers' Bond [Main]");

describe("ST13-019 The Three Brothers' Bond [Trigger]", () => {
  it("[Trigger]: activate this card's [Main] effect (the look at 5), at no DON!! cost", () => {
    const deck = [ACE2, V.c1, V.c2, V.c3, V.c4, V.c5, V.c6, V.c7, V.c1, V.c2];
    const g = triggerGame(ID, { deck, life: [ID, V.c1, V.c2] });
    g.act({ type: 'trigger', activate: true });
    expect(dec(g)?.kind).toBe('choose');
    expect(canPick(g, g.find('p1', 'deck', ACE2))).toBe(true);
    pick(g, [g.find('p1', 'deck', ACE2)]);
    finishOrder(g);
    expect(hand(g, 'p1')).toContain(ACE2);
    expect(idsOf(g, 'p1', 'deck')).toHaveLength(9);
    expect(trash(g, 'p1')).toContain(ID);
    expect(g.eventsOfType('Anomaly')).toHaveLength(0);
  });

  it('[Trigger] declined: the card goes to the hand and nothing is looked at', () => {
    const g = triggerGame(ID, { life: [ID, V.c1, V.c2] });
    g.act({ type: 'trigger', activate: false });
    expect(hand(g, 'p1')).toContain(ID);
  });
});
