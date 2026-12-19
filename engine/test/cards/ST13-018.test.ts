/** ST13-018 Gum-Gum Jet Spear (Event, cost 1). */
import { describe, expect, it } from 'vitest';
import { hand, none, option, pick, trash, V } from './helpers-a09g4.ts';
import { counterAttack, triggerGame } from './helpers-w5c2.ts';

const ID = 'ST13-018';

describe('ST13-018 Gum-Gum Jet Spear [Counter]', () => {
  it('+2000 power during this battle to a Leader or Character', () => {
    const g = counterAttack(ID, V.c3, { life: [V.c1, V.c2, V.c3] });
    pick(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(7000);
  });

  it('then, with 0 Life cards, draw 1 card', () => {
    const g = counterAttack(ID, V.c3, { life: [] });
    const before = hand(g, 'p1').length;
    pick(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(7000);
    expect(hand(g, 'p1')).toHaveLength(before + 1);
  });

  it('with 1 or more Life cards nothing is drawn', () => {
    for (const life of [[V.c1], [V.c1, V.c2, V.c3]]) {
      const g = counterAttack(ID, V.c3, { life });
      const before = hand(g, 'p1').length;
      pick(g, [g.leader('p1')]);
      expect(hand(g, 'p1')).toHaveLength(before);
    }
  });

  it('"up to 1": the power may go to nobody, and the draw still happens at 0 Life', () => {
    const g = counterAttack(ID, V.c3, { life: [] });
    const before = hand(g, 'p1').length;
    none(g);
    expect(g.power(g.leader('p1'))).toBe(5000);
    expect(hand(g, 'p1')).toHaveLength(before + 1);
  });
});

describe('ST13-018 Gum-Gum Jet Spear [Trigger]', () => {
  it('add a Life card (top or bottom) to your hand: add up to 1 card from your hand to the top of Life', () => {
    const g = triggerGame(ID, { hand: [V.c4], life: [ID, V.c1, V.c2] });
    g.act({ type: 'trigger', activate: true });
    option(g, 'top'); // V.c1 to the hand
    pick(g, [g.find('p1', 'hand', V.c1)]);
    expect(g.zone('p1', 'life').map((c) => c.card)).toEqual([V.c1, V.c2]);
    expect(hand(g, 'p1')).toEqual([V.c4]);
    expect(trash(g, 'p1')).toEqual([ID]);
  });

  it('declining the [Trigger] adds this card to the hand and moves no Life card', () => {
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
