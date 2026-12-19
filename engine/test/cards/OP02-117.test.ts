/** OP02-117 Ice Age. */
import { describe, expect, it } from 'vitest';
import { none, play } from './helpers.ts';
import { canPick, choose, costOf, mk, RED, trigStep, V } from './helpers-op02g5.ts';

const ID = 'OP02-117';

describe('OP02-117 Ice Age', () => {
  it('[Main]: an opponent Character gets -5 cost this turn', () => {
    const g = mk(RED, { hand: [ID] }, { characters: [V.c6] });
    play(g, ID);
    choose(g, g.find('p2', 'characters', V.c6));
    expect(costOf(g, 'p2', V.c6)).toBe(1);
  });

  it('the cost does not go below 0, and the reduction ends with the turn', () => {
    const g = mk(RED, { hand: [ID] }, { characters: [V.c3, V.c6] });
    play(g, ID);
    choose(g, g.find('p2', 'characters', V.c3));
    expect(costOf(g, 'p2', V.c3)).toBe(0);
    g.act({ type: 'endTurn' });
    expect(costOf(g, 'p2', V.c3)).toBe(3);
  });

  it('"up to 1" may be none; your own Characters cannot be chosen', () => {
    const g = mk(RED, { hand: [ID], characters: [V.c2] }, { characters: [V.c6] });
    play(g, ID);
    expect(canPick(g, g.find('p1', 'characters', V.c2))).toBe(false);
    none(g);
    expect(costOf(g, 'p2', V.c6)).toBe(6);
  });

  it('[Trigger]: K.O.s an opponent Character with a cost of 3 or less', () => {
    const g = trigStep(ID, {}, [V.c3, V.c4]);
    g.act({ type: 'trigger', activate: true });
    expect(canPick(g, g.find('p2', 'characters', V.c3))).toBe(true); // 3: the boundary
    expect(canPick(g, g.find('p2', 'characters', V.c4))).toBe(false);
    choose(g, g.find('p2', 'characters', V.c3));
    expect(g.zone('p2', 'trash').map((c) => c.card)).toContain(V.c3);
  });
});
