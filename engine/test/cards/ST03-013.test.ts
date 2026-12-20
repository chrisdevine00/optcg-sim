/** ST03-013 Boa Hancock. */
import { describe, expect, it } from 'vitest';
import { blockStep, trigG, V, zoneIds } from './helpers-st0109g2.ts';

const ID = 'ST03-013';

describe('ST03-013 Boa Hancock', () => {
  it('[Trigger]: plays this card', () => {
    const g = trigG(ID);
    g.act({ type: 'trigger', activate: true });
    expect(zoneIds(g, 'p1', 'characters')).toEqual([ID]);
    expect(zoneIds(g, 'p1', 'hand')).toEqual([]);
  });

  it('declining the [Trigger] adds the card to the hand', () => {
    const g = trigG(ID);
    g.act({ type: 'trigger', activate: false });
    expect(zoneIds(g, 'p1', 'hand')).toEqual([ID]);
    expect(zoneIds(g, 'p1', 'characters')).toEqual([]);
  });

  it('[Blocker]: can block (printed keyword)', () => {
    const g = blockStep({ characters: [ID] }, [V.c5], V.c5);
    expect(
      g.legal().some((a) => a.type === 'block' && a.blocker === g.find('p1', 'characters', ID)),
    ).toBe(true);
  });

  it('a played Hancock has no other effect: no prompt after [Trigger]', () => {
    const g = trigG(ID);
    g.act({ type: 'trigger', activate: true });
    expect(g.legal().some((a) => a.type === 'pick')).toBe(false);
  });
});
