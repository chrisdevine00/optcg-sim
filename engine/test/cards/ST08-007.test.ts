/** ST08-007 Nefeltari Vivi. */
import { describe, expect, it } from 'vitest';
import { hand, ids, p2Attacks, toLife, V } from './helpers-st0109g5.ts';

const ID = 'ST08-007';

describe('ST08-007 Nefeltari Vivi', () => {
  it('has [Blocker]: it can block an attack', () => {
    const g = p2Attacks({ characters: [ID] });
    expect(g.card(g.find('p1', 'characters', ID)).keywords).toContain('Blocker');
    expect(
      g.isLegal({ type: 'block', blocker: g.find('p1', 'characters', ID), player: 'p1' }),
    ).toBe(true);
  });

  it('a rested Vivi cannot block', () => {
    const g = p2Attacks({ characters: [{ card: ID, rested: true }] });
    expect(
      g.isLegal({ type: 'block', blocker: g.find('p1', 'characters', ID), player: 'p1' }),
    ).toBe(false);
  });

  it('[Trigger]: play this card', () => {
    const g = p2Attacks({ life: [ID, V.c1, V.c1] });
    toLife(g);
    g.act({ type: 'trigger', activate: true });
    expect(ids(g, 'p1', 'characters')).toEqual([ID]);
    expect(hand(g, 'p1')).toEqual([]);
  });

  it('[Trigger] declined: the card goes to the hand', () => {
    const g = p2Attacks({ life: [ID, V.c1, V.c1] });
    toLife(g);
    g.act({ type: 'trigger', activate: false });
    expect(hand(g, 'p1')).toEqual([ID]);
  });

  it('has no other effect: nothing happens when it is played from hand', () => {
    const g = p2Attacks({ characters: [ID] });
    expect(ids(g, 'p1', 'characters')).toEqual([ID]);
  });
});
