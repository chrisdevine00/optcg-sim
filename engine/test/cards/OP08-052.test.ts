/** OP08-052 Portgas.D.Ace. */
import { describe, expect, it } from 'vitest';
import { dec, expectDecision, none, option, pick, play } from './helpers.ts';
import { deckOf, idsOf, mk, optionIds, V, WB3, WB4, WB5, WB_EVENT } from './helpers-op08g3.ts';

const ID = 'OP08-052';
const start = (top: string) => mk({ hand: [ID], deck: deckOf([top, V.c2]) });

describe('OP08-052 Portgas.D.Ace', () => {
  it('reveals the top card and plays a Whitebeard Pirates Character of cost 4 or less; nothing is left to place', () => {
    const g = start(WB4);
    play(g, ID);
    expect(g.eventsOfType('CardRevealed').some((e) => e.reason === 'effect')).toBe(true);
    expectDecision(g, 'choose', 'p1');
    pick(g, [g.zone('p1', 'deck')[0]!.instance]);
    expect(dec(g)?.kind).toBe('main');
    expect(idsOf(g, 'p1', 'characters')).toEqual([ID, WB4]);
    expect(idsOf(g, 'p1', 'deck')[0]).toBe(V.c2);
    expect(idsOf(g, 'p1', 'deck')).toHaveLength(11);
  });

  it('a type that merely includes the name counts; cost 3 and cost 4 are candidates', () => {
    const g = start(WB3);
    play(g, ID);
    pick(g, [g.zone('p1', 'deck')[0]!.instance]);
    expect(idsOf(g, 'p1', 'characters')).toContain(WB3);
  });

  it('"up to 1": declining plays nothing and the revealed card is placed at the top or bottom', () => {
    const g = start(WB4);
    play(g, ID);
    none(g);
    expect(optionIds(g)).toEqual(['top', 'bottom']);
    option(g, 'bottom');
    expect(idsOf(g, 'p1', 'characters')).toEqual([ID]);
    expect(idsOf(g, 'p1', 'deck')[0]).toBe(V.c2);
    expect(idsOf(g, 'p1', 'deck').at(-1)).toBe(WB4);
  });

  it('cost 5 is too expensive: nothing to play, the revealed card is placed', () => {
    const g = start(WB5);
    play(g, ID);
    expect(optionIds(g)).toEqual(['top', 'bottom']);
    option(g, 'top');
    expect(idsOf(g, 'p1', 'characters')).toEqual([ID]);
    expect(idsOf(g, 'p1', 'deck')[0]).toBe(WB5);
  });

  it('an Event of the type, or a Character of another type, is not played; it is placed', () => {
    for (const top of [WB_EVENT, V.c3]) {
      const g = start(top);
      play(g, ID);
      option(g, 'bottom');
      expect(idsOf(g, 'p1', 'characters')).toEqual([ID]);
      expect(idsOf(g, 'p1', 'deck').at(-1)).toBe(top);
    }
  });
});
