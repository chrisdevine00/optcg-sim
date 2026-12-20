/** ST03-010 Bartholomew Kuma. */
import { queries } from '@optcg/engine';
import { describe, expect, it } from 'vitest';
import { drain, mk, play, trigG, V, zoneIds, dec, expectDecision } from './helpers-st0109g2.ts';

const ID = 'ST03-010';

describe('ST03-010 Bartholomew Kuma', () => {
  it('[On Play]: looks at 3 cards and returns them to the top or bottom in any order; nothing is lost', () => {
    const g = mk({ hand: [ID], deck: [V.c1, V.c2, V.c3, V.c4] });
    play(g, ID);
    expectDecision(g, 'choose');
    drain(g);
    expect(dec(g)?.kind).toBe('main');
    expect([...zoneIds(g, 'p1', 'deck')].sort()).toEqual([V.c1, V.c2, V.c3, V.c4].sort());
    expect(zoneIds(g, 'p1', 'hand')).toEqual([]);
  });

  it('Q47: all 3 go to one end (top or bottom), the 4th card stays where it was', () => {
    const g = mk({ hand: [ID], deck: [V.c1, V.c2, V.c3, V.c4] });
    play(g, ID);
    drain(g);
    const deck = zoneIds(g, 'p1', 'deck');
    const first = deck.slice(0, 3).sort();
    const last = deck.slice(1).sort();
    const three = [V.c1, V.c2, V.c3].sort();
    expect(first.join() === three.join() || last.join() === three.join()).toBe(true);
  });

  it('Q48: works with 2 cards in the deck (looks at what is there)', () => {
    const g = mk({ hand: [ID], deck: [V.c1, V.c2] });
    play(g, ID);
    drain(g);
    expect([...zoneIds(g, 'p1', 'deck')].sort()).toEqual([V.c1, V.c2].sort());
    expect(queries.result(g.state)).toBe(null);
  });

  it('[Trigger]: plays this card', () => {
    const g = trigG(ID);
    g.act({ type: 'trigger', activate: true });
    expect(zoneIds(g, 'p1', 'characters')).toEqual([ID]);
  });

  it('declining the [Trigger] adds the card to the hand', () => {
    const g = trigG(ID);
    g.act({ type: 'trigger', activate: false });
    expect(zoneIds(g, 'p1', 'hand')).toEqual([ID]);
  });
});
