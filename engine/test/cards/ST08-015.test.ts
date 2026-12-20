/** ST08-015 Gum-Gum Pistol. */
import { describe, expect, it } from 'vitest';
import {
  canPick,
  dec,
  hand,
  ids,
  mk,
  none,
  p2Attacks,
  pick,
  play,
  toLife,
  V,
} from './helpers-st0109g5.ts';

const ID = 'ST08-015';
const start = () => mk({ hand: [ID] }, { characters: [V.c1, V.c2, V.c3] });

describe('ST08-015 Gum-Gum Pistol', () => {
  it('[Main] K.O. up to 1 opponent Character with a cost of 2 or less', () => {
    const g = start();
    play(g, ID);
    pick(g, [g.find('p2', 'characters', V.c2)]);
    expect(ids(g, 'p2', 'characters')).toEqual([V.c1, V.c3]);
    expect(ids(g, 'p2', 'trash')).toEqual([V.c2]);
    expect(ids(g, 'p1', 'trash')).toEqual([ID]);
  });

  it('a Character with a cost of 3 is not a candidate', () => {
    const g = start();
    play(g, ID);
    expect(canPick(g, g.find('p2', 'characters', V.c3))).toBe(false);
    expect(canPick(g, g.find('p2', 'characters', V.c1))).toBe(true);
  });

  it('"up to 1": may K.O. nothing', () => {
    const g = start();
    play(g, ID);
    none(g);
    expect(ids(g, 'p2', 'characters')).toHaveLength(3);
    expect(dec(g)?.kind).toBe('main');
  });

  it('[Trigger]: draw 1 card', () => {
    const g = p2Attacks({ life: [ID, V.c1, V.c1], deck: [V.c4, V.c5] });
    toLife(g);
    g.act({ type: 'trigger', activate: true });
    expect(hand(g, 'p1')).toEqual([V.c4]);
    expect(ids(g, 'p1', 'trash')).toEqual([ID]);
  });

  it('[Trigger] declined: the card goes to the hand and nothing is drawn', () => {
    const g = p2Attacks({ life: [ID, V.c1, V.c1], deck: [V.c4, V.c5] });
    toLife(g);
    g.act({ type: 'trigger', activate: false });
    expect(hand(g, 'p1')).toEqual([ID]);
  });
});
