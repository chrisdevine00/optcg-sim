/** OP04-099 Olin. QA-OP04 Q57; the name [Charlotte Linlin] is exercised with Hera in OP04-111. */
import { describe, expect, it } from 'vitest';
import { hand, trash } from './helpers.ts';
import { cardsOf, trigGame } from './helpers-a10g4.ts';
import { V } from './helpers.ts';

const ID = 'OP04-099';

describe('OP04-099 Olin', () => {
  it('QA-OP04 Q57: [Trigger] with 2 Life before the damage (1 after): play this card', () => {
    const g = trigGame(ID); // Life: [Olin, one more]; Olin is taken, 1 is left
    g.act({ type: 'trigger', activate: true });
    expect(cardsOf(g, 'p1', 'characters')).toEqual([ID]);
    expect(g.life('p1')).toBe(1);
  });

  it('with 1 Life before the damage (0 after) it is played too', () => {
    const g = trigGame(ID, { life: [ID] });
    g.act({ type: 'trigger', activate: true });
    expect(cardsOf(g, 'p1', 'characters')).toEqual([ID]);
  });

  it('with 3 Life before the damage (2 after) it is not played and goes to the trash', () => {
    const g = trigGame(ID, { life: [ID, V.c1, V.c1] });
    g.act({ type: 'trigger', activate: true });
    expect(cardsOf(g, 'p1', 'characters')).toEqual([]);
    expect(trash(g, 'p1')).toContain(ID);
  });

  it('declining the [Trigger] adds it to the hand', () => {
    const g = trigGame(ID);
    g.act({ type: 'trigger', activate: false });
    expect(hand(g, 'p1')).toEqual([ID]);
    expect(cardsOf(g, 'p1', 'characters')).toEqual([]);
  });
});
