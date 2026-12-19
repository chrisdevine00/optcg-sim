/** OP02-119 Meteor Volcano. */
import { describe, expect, it } from 'vitest';
import { hand, none, pick, play, trash } from './helpers.ts';
import { BLUE } from './helpers.ts';
import { canPick, choose, mk, RED, trigStep, V } from './helpers-op02g5.ts';

const ID = 'OP02-119';

describe('OP02-119 Meteor Volcano', () => {
  it('[Main]: K.O.s an opponent Character with a cost of 1 or less', () => {
    const g = mk(RED, { hand: [ID] }, { characters: [V.c1, V.c2] });
    play(g, ID);
    expect(canPick(g, g.find('p2', 'characters', V.c1))).toBe(true); // 1: the boundary
    expect(canPick(g, g.find('p2', 'characters', V.c2))).toBe(false);
    choose(g, g.find('p2', 'characters', V.c1));
    expect(g.zone('p2', 'characters').map((c) => c.card)).toEqual([V.c2]);
  });

  it('"up to 1" may be none; your own Characters cannot be chosen', () => {
    const g = mk(RED, { hand: [ID], characters: [V.c1] }, { characters: [V.c1] });
    play(g, ID);
    expect(canPick(g, g.find('p1', 'characters', V.c1))).toBe(false);
    none(g);
    expect(g.zone('p2', 'characters')).toHaveLength(1);
  });

  it('[Trigger]: draws 2 cards, then trashes 1 card from the hand', () => {
    const g = trigStep(ID, { hand: [V.c3] }, []);
    g.act({ type: 'trigger', activate: true });
    expect(hand(g, 'p1')).toHaveLength(3);
    pick(g, [g.find('p1', 'hand', V.c3)]);
    expect(hand(g, 'p1')).toHaveLength(2);
    expect(trash(g, 'p1')).toContain(V.c3);
  });

  it('[Trigger]: the trashed card may be one of the two just drawn', () => {
    const g = trigStep(ID, {}, []);
    g.act({ type: 'trigger', activate: true });
    expect(hand(g, 'p1')).toHaveLength(2);
    pick(g, [g.find('p1', 'hand', BLUE)]);
    expect(hand(g, 'p1')).toHaveLength(1);
  });
});
