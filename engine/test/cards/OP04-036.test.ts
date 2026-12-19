/** OP04-036 Donquixote Family. */
import { describe, expect, it } from 'vitest';
import {
  canPick,
  counterStep,
  DPC,
  dec,
  endCounter,
  finishOrder,
  hand,
  mk,
  none,
  offeredAb,
  pick,
  triggerGame,
  useCounter,
  V,
} from './helpers-op04g2.ts';

const ID = 'OP04-036';
const DECK = [V.c1, DPC.c3, V.c2, DPC.c4, V.c3, V.c4, V.c5];

describe('OP04-036 Donquixote Family', () => {
  const battle = (deck: string[] = DECK) =>
    counterStep(
      { leader: 'ST03-001', hand: [ID], deck, costArea: { active: 1, rested: 0 } },
      {},
      V.c4,
    );

  it('[Counter]: looks at 5, adds a {Donquixote Pirates} card to your hand, the rest go to the bottom', () => {
    const g = battle();
    useCounter(g, ID);
    expect(canPick(g, g.find('p1', 'deck', DPC.c3))).toBe(true);
    expect(canPick(g, g.find('p1', 'deck', DPC.c4))).toBe(true);
    expect(canPick(g, g.find('p1', 'deck', V.c1))).toBe(false);
    expect(canPick(g, g.find('p1', 'deck', V.c4))).toBe(false); // the 6th card is not looked at
    pick(g, [g.find('p1', 'deck', DPC.c3)]);
    finishOrder(g);
    expect(hand(g, 'p1')).toEqual([DPC.c3]);
    const deck = g.zone('p1', 'deck').map((c) => c.card);
    expect(deck).toHaveLength(6);
    expect(deck.slice(0, 2)).toEqual([V.c4, V.c5]); // the unseen cards are now on top
    expect(deck.slice(2).sort()).toEqual([V.c1, V.c2, DPC.c4, V.c3].sort());
    endCounter(g);
  });

  it('"up to 1": may add nothing; all 5 go to the bottom', () => {
    const g = battle();
    useCounter(g, ID);
    none(g);
    finishOrder(g);
    expect(hand(g, 'p1')).toEqual([]);
    expect(g.zone('p1', 'deck')[0]!.card).toBe(V.c4);
  });

  it('with no {Donquixote Pirates} card in the top 5 nothing can be added', () => {
    const g = battle([V.c1, V.c2, V.c3, V.c4, V.c5, DPC.c3]);
    useCounter(g, ID);
    if (dec(g)?.kind === 'choose') none(g);
    finishOrder(g);
    expect(hand(g, 'p1')).toEqual([]);
    expect(g.zone('p1', 'deck')[0]!.card).toBe(DPC.c3);
  });

  it("[Trigger]: activates this card's [Counter] effect", () => {
    const g = triggerGame(ID, { deck: DECK });
    g.act({ type: 'trigger', activate: true });
    pick(g, [g.find('p1', 'deck', DPC.c4)]);
    finishOrder(g);
    expect(hand(g, 'p1')).toEqual([DPC.c4]);
  });

  it('Q28: cannot be activated in the Main Phase (a [Counter] timing only)', () => {
    const g = mk({ hand: [ID], deck: DECK });
    expect(offeredAb(g, g.find('p1', 'hand', ID), 'counter')).toBe(false);
    expect(
      g.legal().some((a) => a.type === 'playCard' && a.card === g.find('p1', 'hand', ID)),
    ).toBe(false);
  });
});
