/** OP07-083 Gecko Moria. */
import { describe, expect, it } from 'vitest';
import { dec, expectDecision, pick, trash, V } from './helpers.ts';
import { activate, mk, offeredAb, TB } from './helpers-op07g3.ts';

const ID = 'OP07-083';
const start = (tr: string[] = [...TB]) => mk({ characters: [ID], trash: tr });
const settle = (g: ReturnType<typeof start>) => {
  while (dec(g)?.kind === 'order') g.act(g.legal().find((a) => a.type === 'order')!);
};

describe('OP07-083 Gecko Moria', () => {
  it('[Activate: Main] place 4 {Thriller Bark Pirates} cards from the trash at the bottom of the deck: gains [Banish] and +1000 power this turn', () => {
    const g = start();
    const me = g.find('p1', 'characters', ID);
    activate(g, me, 'activate');
    if (dec(g)?.kind === 'choose')
      pick(
        g,
        TB.map((c, i) => g.find('p1', 'trash', c, c === TB[2] ? 0 : 0 + (i > 99 ? 1 : 0))),
      );
    settle(g);
    expect(g.card(me).keywords).toContain('Banish');
    expect(g.power(me)).toBe(6000);
    expect(trash(g, 'p1')).toEqual([]);
    expect(g.zone('p1', 'deck')).toHaveLength(14);
    expectDecision(g, 'main', 'p1');
  });

  it('with 5 cards of the type in the trash, exactly 4 are placed', () => {
    const g = start([...TB, 'OP06-094']);
    const me = g.find('p1', 'characters', ID);
    activate(g, me, 'activate');
    pick(g, [
      g.find('p1', 'trash', TB[0]),
      g.find('p1', 'trash', TB[1]),
      g.find('p1', 'trash', TB[3]),
      g.find('p1', 'trash', TB[2]),
    ]);
    settle(g);
    expect(trash(g, 'p1')).toHaveLength(1);
    expect(g.power(me)).toBe(6000);
  });

  it('not offered with only 3 {Thriller Bark Pirates} cards in the trash (others do not count)', () => {
    const g = start([TB[0], TB[1], TB[3], V.c1, V.c2]);
    expect(offeredAb(g, g.find('p1', 'characters', ID), 'activate')).toBe(false);
  });

  it('the boost ends with the turn', () => {
    const g = start();
    const me = g.find('p1', 'characters', ID);
    activate(g, me, 'activate');
    if (dec(g)?.kind === 'choose')
      pick(
        g,
        TB.map((c) => g.find('p1', 'trash', c)),
      );
    settle(g);
    g.act({ type: 'endTurn' });
    expect(g.power(me)).toBe(5000);
    expect(g.card(me).keywords).not.toContain('Banish');
  });
});
