/** OP01-027 Round Table. */
import { describe, expect, it } from 'vitest';
import { dec, expectDecision, none, play, trash } from './helpers.ts';
import { canPick, choose, mk, V } from './helpers-op01g2.ts';

const ID = 'OP01-027';
const start = () => mk({ hand: [ID] }, { characters: [V.c7, V.c1] });

describe('OP01-027 Round Table', () => {
  it('[Main]: up to 1 opponent Character gets -10000 power during this turn', () => {
    const g = start();
    play(g, ID);
    expectDecision(g, 'choose', 'p1');
    choose(g, g.find('p2', 'characters', V.c7));
    expect(g.power(g.find('p2', 'characters', V.c7))).toBe(-1000);
    expect(g.power(g.find('p2', 'characters', V.c1))).toBe(3000);
    expect(trash(g, 'p1')).toEqual([ID]);
  });

  it('only Characters are candidates: not the opposing Leader, not your own cards', () => {
    const g = mk({ hand: [ID], characters: [V.c2] }, { characters: [V.c1] });
    play(g, ID);
    expect(canPick(g, g.find('p2', 'characters', V.c1))).toBe(true);
    expect(canPick(g, g.leader('p2'))).toBe(false);
    expect(canPick(g, g.leader('p1'))).toBe(false);
    expect(canPick(g, g.find('p1', 'characters', V.c2))).toBe(false);
  });

  it('"up to 1": may choose nobody', () => {
    const g = start();
    play(g, ID);
    none(g);
    expect(g.power(g.find('p2', 'characters', V.c7))).toBe(9000);
    expect(dec(g)?.kind).toBe('main');
  });

  it('the lowering lasts only this turn', () => {
    const g = start();
    play(g, ID);
    choose(g, g.find('p2', 'characters', V.c7));
    g.act({ type: 'endTurn' });
    expect(g.power(g.find('p2', 'characters', V.c7))).toBe(9000);
  });

  it('with no opposing Character the choice is empty and the Event is still used', () => {
    const g = mk({ hand: [ID] });
    play(g, ID);
    if (dec(g)?.kind === 'choose') none(g);
    expect(trash(g, 'p1')).toEqual([ID]);
  });
});
