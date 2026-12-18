/** OP08-054 You Can't Take Our King This Early in the Game. */
import { describe, expect, it } from 'vitest';
import { dec, none, option, pick, trash } from './helpers.ts';
import { counterGame } from './helpers-op14g4.ts';
import { deckOf, idsOf, optionIds, PLAIN_PURPLE, V, WB3, WB4, WB_EVENT } from './helpers-op08g3.ts';

const ID = 'OP08-054';
const start = (top: string) =>
  counterGame(ID, { leader: PLAIN_PURPLE, deck: deckOf([top, V.c2]) });
const buff = (g: ReturnType<typeof start>) => {
  pick(g, [g.leader('p1')]);
};

describe('OP08-054 You Can\'t Take Our King This Early in the Game.', () => {
  it('[Counter] +3000 to your Leader for the battle, then plays a revealed Whitebeard Pirates Character of cost 3 or less', () => {
    const g = start(WB3);
    buff(g);
    expect(g.power(g.leader('p1'))).toBe(8000);
    pick(g, [g.zone('p1', 'deck')[0]!.instance]);
    expect(idsOf(g, 'p1', 'characters')).toEqual([WB3]);
    expect(idsOf(g, 'p1', 'deck')[0]).toBe(V.c2);
    expect(trash(g, 'p1')).toEqual([ID]);
  });

  it('cost 4 is too expensive: the +3000 still applies and the revealed card is placed', () => {
    const g = start(WB4);
    buff(g);
    expect(g.power(g.leader('p1'))).toBe(8000);
    expect(optionIds(g)).toEqual(['top', 'bottom']);
    option(g, 'bottom');
    expect(idsOf(g, 'p1', 'characters')).toEqual([]);
    expect(idsOf(g, 'p1', 'deck')[0]).toBe(V.c2);
    expect(idsOf(g, 'p1', 'deck').at(-1)).toBe(WB4);
  });

  it('"up to 1": the play can be declined, then the revealed card is placed at the top or bottom', () => {
    const g = start(WB3);
    buff(g);
    none(g);
    option(g, 'top');
    expect(idsOf(g, 'p1', 'characters')).toEqual([]);
    expect(idsOf(g, 'p1', 'deck')[0]).toBe(WB3);
  });

  it('an Event of the type, or a Character of another type, is not played', () => {
    for (const top of [WB_EVENT, V.c3]) {
      const g = start(top);
      buff(g);
      option(g, 'top');
      expect(idsOf(g, 'p1', 'characters')).toEqual([]);
      expect(idsOf(g, 'p1', 'deck')[0]).toBe(top);
    }
  });

  it('"up to 1" of the buff: it may be given to nobody', () => {
    const g = start(V.c3);
    none(g);
    expect(g.power(g.leader('p1'))).toBe(5000);
    option(g, 'top');
    expect(dec(g)?.kind).toBe('counter');
  });
});
