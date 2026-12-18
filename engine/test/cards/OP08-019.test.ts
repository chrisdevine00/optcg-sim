/** OP08-019 Munch-Munch Mutation. */
import { describe, expect, it } from 'vitest';
import { endCounter, expectDecision, none, passBlock, pick, play, V } from './helpers.ts';
import { counterGame } from './helpers-a10g4.ts';
import { ids, mk } from './helpers-op08g1.ts';

const ID = 'OP08-019';

describe('OP08-019 Munch-Munch Mutation', () => {
  it('[Main]: -3000 on an opposing Character, then +3000 on one of your Characters', () => {
    const g = mk({ hand: [ID], characters: [V.c3] }, { characters: [V.c6] });
    play(g, ID);
    const theirs = g.find('p2', 'characters', V.c6);
    const mine = g.find('p1', 'characters', V.c3);
    pick(g, [theirs]);
    pick(g, [mine]);
    expect(g.power(theirs)).toBe(5000);
    expect(g.power(mine)).toBe(8000);
    g.act({ type: 'endTurn' });
    expect(g.power(theirs)).toBe(8000);
  });

  it('QA-OP08 Q4: the +3000 is still given when the -3000 is declined, and vice versa', () => {
    const g = mk({ hand: [ID], characters: [V.c3] }, { characters: [V.c6] });
    play(g, ID);
    none(g);
    pick(g, [g.find('p1', 'characters', V.c3)]);
    expect(g.power(g.find('p1', 'characters', V.c3))).toBe(8000);
    expect(g.power(g.find('p2', 'characters', V.c6))).toBe(8000);
    const h = mk({ hand: [ID], characters: [V.c3] }, { characters: [V.c6] });
    play(h, ID);
    pick(h, [h.find('p2', 'characters', V.c6)]);
    none(h);
    expect(h.power(h.find('p2', 'characters', V.c6))).toBe(5000);
    expect(h.power(h.find('p1', 'characters', V.c3))).toBe(5000);
  });

  it('[Counter]: the same effect while defending', () => {
    const g = counterGame(ID, { characters: [V.c3] }, { characters: [V.c6] }, true, V.c7, 'main');
    pick(g, [g.find('p2', 'characters', V.c6)]);
    const mine = g.find('p1', 'characters', V.c3);
    pick(g, [mine]);
    expect(g.power(mine)).toBe(8000);
    expect(g.power(g.find('p2', 'characters', V.c6))).toBe(5000);
  });

  it('[Trigger]: K.O.s up to 1 opposing Character with 5000 power or less (6000 is not eligible)', () => {
    const g = mk(
      { life: [ID, V.c1, V.c1] },
      { characters: [V.c7, V.c3, V.c4] },
      { turn: 4, activePlayer: 'p2' },
    );
    g.act({ type: 'attack', attacker: g.find('p2', 'characters', V.c7), target: g.leader('p1') });
    passBlock(g);
    endCounter(g);
    expectDecision(g, 'trigger', 'p1');
    g.act({ type: 'trigger', activate: true });
    pick(g, [g.find('p2', 'characters', V.c3)]);
    expect(ids(g, 'p2', 'characters')).toEqual([V.c7, V.c4]);
  });
});
