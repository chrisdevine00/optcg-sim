/** OP01-058 Punk Gibson. */
import { describe, expect, it } from 'vitest';
import { none, pick } from './helpers.ts';
import { canPick, choose, counterVs, trigVs, useCounter, V } from './helpers-op01g3.ts';

const ID = 'OP01-058';
const isRested = (g: ReturnType<typeof counterVs>, c: string) =>
  g.card(g.find('p2', 'characters', c)).rested;

describe('OP01-058 Punk Gibson', () => {
  it('[Counter] +4000 power during this battle, then rests up to 1 opposing Character with a cost of 4 or less', () => {
    const g = counterVs({ hand: [ID] }, V.c7, { characters: [V.c4, V.c6] });
    useCounter(g, ID);
    choose(g, g.leader('p1'));
    expect(g.power(g.leader('p1'))).toBe(9000);
    expect(canPick(g, g.find('p2', 'characters', V.c4))).toBe(true); // cost 4: the boundary
    expect(canPick(g, g.find('p2', 'characters', V.c6))).toBe(false);
    choose(g, g.find('p2', 'characters', V.c4));
    expect(isRested(g, V.c4)).toBe(true);
    expect(isRested(g, V.c6)).toBe(false);
  });

  it('"Then" is independent: the rest still happens when nobody is given the +4000', () => {
    const g = counterVs({ hand: [ID] }, V.c7, { characters: [V.c4] });
    useCounter(g, ID);
    none(g);
    expect(g.power(g.leader('p1'))).toBe(5000);
    choose(g, g.find('p2', 'characters', V.c4));
    expect(isRested(g, V.c4)).toBe(true);
  });

  it('works on a Character of yours', () => {
    const g = counterVs({ hand: [ID], characters: [V.c2] }, V.c7);
    useCounter(g, ID);
    choose(g, g.find('p1', 'characters', V.c2));
    expect(g.power(g.find('p1', 'characters', V.c2))).toBe(8000);
  });

  it("[Trigger] rests up to 1 of the opponent's Characters of any cost", () => {
    const g = trigVs(ID, {}, { characters: [V.c6] });
    g.act({ type: 'trigger', activate: true });
    expect(canPick(g, g.find('p2', 'characters', V.c6))).toBe(true);
    expect(canPick(g, g.leader('p2'))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c6)]);
    expect(g.card(g.find('p2', 'characters', V.c6)).rested).toBe(true);
  });
});
