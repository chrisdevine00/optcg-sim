/** OP03-100 Kingbaum (only a [Trigger]). */
import { describe, expect, it } from 'vitest';
import { expectDecision, hand, option } from './helpers.ts';
import { PLAIN_CARD, TRIG_CARD, triggerGame, zoneIds } from './helpers-op03g5.ts';

const ID = 'OP03-100';

describe('OP03-100 Kingbaum', () => {
  it('[Trigger]: trash 1 card from the top of your Life cards: play this card', () => {
    const g = triggerGame(ID, { life: [ID, PLAIN_CARD, TRIG_CARD] });
    g.act({ type: 'trigger', activate: true });
    option(g, 'top');
    expect(zoneIds(g, 'p1', 'characters')).toEqual([ID]);
    expect(zoneIds(g, 'p1', 'life')).toEqual([TRIG_CARD]);
    expect(zoneIds(g, 'p1', 'trash')).toContain(PLAIN_CARD);
    expect(hand(g, 'p1')).toEqual([]);
  });

  it('may take the card from the bottom of your Life cards instead', () => {
    const g = triggerGame(ID, { life: [ID, PLAIN_CARD, TRIG_CARD] });
    g.act({ type: 'trigger', activate: true });
    option(g, 'bottom');
    expect(zoneIds(g, 'p1', 'characters')).toEqual([ID]);
    expect(zoneIds(g, 'p1', 'life')).toEqual([PLAIN_CARD]);
    expect(zoneIds(g, 'p1', 'trash')).toContain(TRIG_CARD);
  });

  it('the trashed Life card is not damage: its own [Trigger] is not offered', () => {
    const g = triggerGame(ID, { life: [ID, TRIG_CARD, PLAIN_CARD] });
    g.act({ type: 'trigger', activate: true });
    option(g, 'top');
    expect(zoneIds(g, 'p1', 'trash')).toContain(TRIG_CARD);
    expectDecision(g, 'main', 'p2');
  });

  it('QA-OP03 Q43: with no other Life card the cost cannot be paid (the revealed card has left the Life area)', () => {
    const g = triggerGame(ID, { life: [ID] });
    expect(g.isLegal({ type: 'trigger', activate: true, player: 'p1' })).toBe(false);
    g.act({ type: 'trigger', activate: false });
    expect(hand(g, 'p1')).toEqual([ID]);
    expect(zoneIds(g, 'p1', 'characters')).toEqual([]);
  });

  it('may be declined: the card goes to the hand and no Life card is trashed', () => {
    const g = triggerGame(ID, { life: [ID, PLAIN_CARD] });
    g.act({ type: 'trigger', activate: false });
    expect(hand(g, 'p1')).toEqual([ID]);
    expect(zoneIds(g, 'p1', 'life')).toEqual([PLAIN_CARD]);
  });
});
