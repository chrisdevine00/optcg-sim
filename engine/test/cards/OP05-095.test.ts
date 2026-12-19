/** OP05-095 Dragon Claw: [Counter] +4000 power during this battle; then if you have 15 or more cards in your trash, K.O. up to 1 opposing Character cost 4 or less. */
import { describe, expect, it } from 'vitest';
import { BLUE, none, pick, times, V } from './helpers.ts';
import { canPick } from './helpers-a09g1.ts';
import { counterStep } from './helpers-kalgara.ts';

const ID = 'OP05-095';
const setup = (trashN: number) =>
  counterStep(
    { hand: [ID], trash: times(trashN, BLUE), costArea: { active: 2, rested: 0 } },
    { characters: [V.c7, V.c4, V.c5] },
  );
const counter = (g: ReturnType<typeof setup>) => {
  g.act({ type: 'activate', card: g.find('p1', 'hand', ID), ability: 'counter' });
  pick(g, [g.leader('p1')]);
};

describe('OP05-095 Dragon Claw', () => {
  it('+4000 power to the Leader during this battle', () => {
    const g = setup(0);
    counter(g);
    expect(g.power(g.leader('p1'))).toBe(9000);
  });

  it('with 15 or more cards in the trash, K.O.s an opposing Character cost 4 or less', () => {
    const g = setup(15);
    counter(g);
    expect(canPick(g, g.find('p2', 'characters', V.c5))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c4)]);
    expect(g.zone('p2', 'characters').map((c) => c.card)).toEqual([V.c7, V.c5]);
  });

  it('with 14 cards the Event itself makes 15 (Q&A OP05 Q36)', () => {
    const g = setup(14);
    counter(g);
    pick(g, [g.find('p2', 'characters', V.c4)]);
    expect(g.zone('p2', 'characters').map((c) => c.card)).not.toContain(V.c4);
  });

  it('with 13 cards nothing is K.O.d', () => {
    const g = setup(13);
    counter(g);
    expect(g.zone('p2', 'characters')).toHaveLength(3);
    expect(g.power(g.leader('p1'))).toBe(9000);
  });

  it('"up to 1": may K.O. nobody', () => {
    const g = setup(15);
    counter(g);
    none(g);
    expect(g.zone('p2', 'characters')).toHaveLength(3);
  });
});
