/** ST13-017 Flame Dragon King (Event, cost 2). */
import { describe, expect, it } from 'vitest';
import { dec, hand, idsOf, none, option, pick, trash, V } from './helpers-a09g4.ts';
import { counterAttack, triggerGame } from './helpers-w5c2.ts';

const ID = 'ST13-017';
const lifeOf = (g: ReturnType<typeof counterAttack>) =>
  g.zone('p1', 'life').map((c) => [c.card, c.faceUp]);

describe('ST13-017 Flame Dragon King [Counter]', () => {
  it('+4000 power during this battle to a Leader or Character; then look at all your Life cards and reorder them', () => {
    const g = counterAttack(ID, V.c3, { life: [V.c1, V.c2, V.c3] });
    pick(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(9000);
    expect(dec(g)!.kind).toBe('order');
    g.act({ type: 'order', first: g.find('p1', 'life', V.c3) });
    g.act({ type: 'order', first: g.find('p1', 'life', V.c1) });
    expect(idsOf(g, 'p1', 'life')).toEqual([V.c3, V.c1, V.c2]);
    expect(g.life('p1')).toBe(3);
    expect(g.eventsOfType('Anomaly')).toHaveLength(0);
  });

  it('QA-ST13 Q13: face-up Life cards go back face-up, face-down ones face-down', () => {
    const g = counterAttack(ID, V.c3, {
      life: [{ card: V.c1, faceUp: true } as never, V.c2, V.c3],
    });
    pick(g, [g.leader('p1')]);
    g.act({ type: 'order', first: g.find('p1', 'life', V.c2) });
    g.act({ type: 'order', first: g.find('p1', 'life', V.c3) });
    expect(lifeOf(g)).toEqual([
      [V.c2, false],
      [V.c3, false],
      [V.c1, true],
    ]);
  });

  it('"up to 1": the power may be given to nobody; the look still happens', () => {
    const g = counterAttack(ID, V.c3, { life: [V.c1, V.c2, V.c3] });
    none(g);
    expect(g.power(g.leader('p1'))).toBe(5000);
    expect(dec(g)!.kind).toBe('order');
  });

  it('with 0 Life cards only the power is given', () => {
    const g = counterAttack(ID, V.c3, { life: [] });
    pick(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(9000);
    expect(dec(g)?.kind).not.toBe('order');
  });
});

describe('ST13-017 Flame Dragon King [Trigger]', () => {
  it('add a Life card (top or bottom) to your hand: add up to 1 card from your hand to the top of Life, face-down', () => {
    const g = triggerGame(ID, { hand: [V.c4], life: [ID, V.c1, V.c2] });
    g.act({ type: 'trigger', activate: true });
    option(g, 'bottom'); // V.c2 to the hand
    expect(hand(g, 'p1').sort()).toEqual([V.c2, V.c4].sort());
    pick(g, [g.find('p1', 'hand', V.c4)]);
    expect(g.zone('p1', 'life').map((c) => [c.card, c.faceUp])).toEqual([
      [V.c4, false],
      [V.c1, false],
    ]);
    expect(trash(g, 'p1')).toEqual([ID]);
  });

  it('"up to 1": may add nothing back; the cost is still paid', () => {
    const g = triggerGame(ID, { hand: [V.c4], life: [ID, V.c1, V.c2] });
    g.act({ type: 'trigger', activate: true });
    option(g, 'top');
    none(g);
    expect(g.life('p1')).toBe(1);
    expect(hand(g, 'p1')).toContain(V.c1);
  });

  it('"you may": declining the [Trigger] adds this card to the hand and moves no Life card', () => {
    const g = triggerGame(ID, { hand: [V.c4], life: [ID, V.c1, V.c2] });
    g.act({ type: 'trigger', activate: false });
    expect(g.life('p1')).toBe(2);
    expect(hand(g, 'p1').sort()).toEqual([V.c4, ID].sort());
  });

  it('with no Life left after this card the cost cannot be paid: the [Trigger] cannot be activated, the card goes to the hand', () => {
    const g = triggerGame(ID, { hand: [V.c4], life: [ID] });
    expect(g.isLegal({ type: 'trigger', activate: true, player: 'p1' })).toBe(false);
    g.act({ type: 'trigger', activate: false });
    expect(g.life('p1')).toBe(0);
    expect(hand(g, 'p1').sort()).toEqual([V.c4, ID].sort());
    expect(g.eventsOfType('Anomaly')).toHaveLength(0);
  });
});
