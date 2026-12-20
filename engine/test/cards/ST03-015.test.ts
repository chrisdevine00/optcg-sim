/** ST03-015 Sables. */
import { describe, expect, it } from 'vitest';
import { canPick, hand, mk, none, pick, play, trigG, V } from './helpers-st0109g2.ts';

const ID = 'ST03-015';

describe('ST03-015 Sables', () => {
  it("[Main]: returns up to 1 Character with a cost of 7 or less to the owner's hand", () => {
    const g = mk({ hand: [ID], characters: [V.c2] }, { characters: [V.c7, V.c6] });
    play(g, ID);
    pick(g, [g.find('p2', 'characters', V.c7)]);
    expect(hand(g, 'p2')).toEqual([V.c7]);
    expect(g.zone('p1', 'trash').map((c) => c.card)).toEqual([ID]);
  });

  it('Q50: may return one of your own Characters', () => {
    const g = mk({ hand: [ID], characters: [V.c2] }, { characters: [V.c7] });
    play(g, ID);
    expect(canPick(g, g.find('p1', 'characters', V.c2))).toBe(true);
    pick(g, [g.find('p1', 'characters', V.c2)]);
    expect(hand(g, 'p1')).toEqual([V.c2]);
  });

  it('"up to 1": may return nothing; a Leader is never a candidate', () => {
    const g = mk({ hand: [ID] }, { characters: [V.c7] });
    play(g, ID);
    expect(canPick(g, g.leader('p2'))).toBe(false);
    none(g);
    expect(g.zone('p2', 'characters')).toHaveLength(1);
  });

  it("[Trigger]: activates this card's [Main] effect", () => {
    const g = trigG(ID, {}, [V.c3]);
    g.act({ type: 'trigger', activate: true });
    expect(canPick(g, g.find('p2', 'characters', V.c3))).toBe(true);
    pick(g, [g.find('p2', 'characters', V.c3)]);
    expect(hand(g, 'p2')).toEqual([V.c3]);
  });
});
