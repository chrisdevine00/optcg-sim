/** OP02-067 Arabesque Brick Fist. */
import { describe, expect, it } from 'vitest';
import { hand, none, play, V } from './helpers.ts';
import { canPick, choose, mk, RED, trigStep } from './helpers-op08g2.ts';

const ID = 'OP02-067';

describe('OP02-067 Arabesque Brick Fist', () => {
  it('[Main]: returns up to 1 Character with a cost of 4 or less to its owner’s hand', () => {
    const g = mk(RED, { hand: [ID] }, { characters: [V.c4, V.c5] });
    play(g, ID);
    expect(canPick(g, g.find('p2', 'characters', V.c4))).toBe(true); // cost 4 is allowed
    expect(canPick(g, g.find('p2', 'characters', V.c5))).toBe(false);
    choose(g, g.find('p2', 'characters', V.c4));
    expect(hand(g, 'p2')).toEqual([V.c4]);
  });

  it('may return your own Character (Q49)', () => {
    const g = mk(RED, { hand: [ID], characters: [V.c2] });
    play(g, ID);
    choose(g, g.find('p1', 'characters', V.c2));
    expect(hand(g, 'p1')).toEqual([V.c2]);
  });

  it('"up to 1": may return nobody', () => {
    const g = mk(RED, { hand: [ID], characters: [V.c2] }, { characters: [V.c1] });
    play(g, ID);
    none(g);
    expect(g.zone('p1', 'characters')).toHaveLength(1);
    expect(g.zone('p2', 'characters')).toHaveLength(1);
  });

  it('[Trigger]: activates this card’s [Main] effect', () => {
    const g = trigStep(ID, {}, [V.c3, V.c6]);
    g.act({ type: 'trigger', activate: true });
    expect(canPick(g, g.find('p2', 'characters', V.c3))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c6))).toBe(false);
    choose(g, g.find('p2', 'characters', V.c3));
    expect(hand(g, 'p2')).toEqual([V.c3]);
  });
});
