/** OP03-020 Striker. */
import { describe, expect, it } from 'vitest';
import { dec, expectDecision, none, pick, V } from './helpers.ts';
import {
  ACE_LEADER,
  activate,
  canPick,
  don,
  EVENT,
  mk,
  offeredAb,
  RED_LEADER,
  settleOrder,
} from './helpers-op03g2.ts';

const ID = 'OP03-020';
const AB = 'search';
const DECK = [V.c1, EVENT, V.c2, V.c3, V.c4, V.c5, V.c6];
const start = (leader: string = ACE_LEADER, deck: string[] = DECK, active = 10) =>
  mk({ leader, stage: ID, deck, costArea: { active, rested: 0 } });

describe('OP03-020 Striker', () => {
  it('[Activate: Main] (2) rest this Stage: with [Portgas.D.Ace], look at 5, reveal up to 1 Event to the hand, the rest to the bottom', () => {
    const g = start();
    activate(g, g.find('p1', 'stage', ID), AB);
    expect(g.card(g.find('p1', 'stage', ID)).rested).toBe(true);
    expect(don(g, 'p1').active).toBe(8);
    expectDecision(g, 'choose', 'p1');
    const inDeck = (c: string) => g.zone('p1', 'deck').find((x) => x.card === c)!.instance;
    expect(canPick(g, inDeck(EVENT))).toBe(true);
    expect(canPick(g, inDeck(V.c1))).toBe(false);
    pick(g, [inDeck(EVENT)]);
    settleOrder(g);
    expect(g.zone('p1', 'hand').map((c) => c.card)).toEqual([EVENT]);
    expect(
      g
        .zone('p1', 'deck')
        .map((c) => c.card)
        .slice(0, 2),
    ).toEqual([V.c5, V.c6]);
    expect(g.zone('p1', 'deck')).toHaveLength(6);
  });

  it('"up to 1": may take nothing, all 5 go to the bottom', () => {
    const g = start();
    activate(g, g.find('p1', 'stage', ID), AB);
    none(g);
    settleOrder(g);
    expect(g.zone('p1', 'hand')).toHaveLength(0);
    expect(g.zone('p1', 'deck')).toHaveLength(7);
  });

  it('only the top 5 are looked at: an Event 6th from the top cannot be taken', () => {
    const g = start(ACE_LEADER, [V.c1, V.c2, V.c3, V.c4, V.c5, EVENT, V.c6]);
    activate(g, g.find('p1', 'stage', ID), AB);
    const six = g.zone('p1', 'deck').find((x) => x.card === EVENT)!.instance;
    if (dec(g)?.kind === 'choose') expect(canPick(g, six)).toBe(false);
    while (dec(g)?.kind === 'choose' || dec(g)?.kind === 'order')
      g.act(g.legal().find((a) => a.type === 'pick' || a.type === 'done' || a.type === 'order')!);
    expect(g.zone('p1', 'hand')).toHaveLength(0);
  });

  it('with another Leader the DON!! and the Stage are rested and nothing else happens (the If follows the colon)', () => {
    const g = start(RED_LEADER);
    expect(offeredAb(g, g.find('p1', 'stage', ID), AB)).toBe(true);
    activate(g, g.find('p1', 'stage', ID), AB);
    expect(g.card(g.find('p1', 'stage', ID)).rested).toBe(true);
    expect(don(g, 'p1').active).toBe(8);
    expectDecision(g, 'main', 'p1');
    expect(g.zone('p1', 'deck')).toHaveLength(7);
    expect(g.zone('p1', 'hand')).toHaveLength(0);
  });

  it('needs 2 active DON!! and an active Stage', () => {
    const g = start(ACE_LEADER, DECK, 1);
    expect(offeredAb(g, g.find('p1', 'stage', ID), AB)).toBe(false);
    const h = mk({ leader: ACE_LEADER, stage: { card: ID, rested: true } });
    expect(offeredAb(h, h.find('p1', 'stage', ID), AB)).toBe(false);
  });
});
