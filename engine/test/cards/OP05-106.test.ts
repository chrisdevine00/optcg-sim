/** OP05-106 Shura: [On Play] look at 5, reveal up to 1 {Sky Island} card other than [Shura] to the hand, rest to the bottom. [Trigger] play this card. */
import { describe, expect, it } from 'vitest';
import { BLUE, hand, none, pick, play, V } from './helpers.ts';
import { canPick, mk, settle } from './helpers-a09g1.ts';
import { damageWith, HOLLY } from './helpers-kalgara.ts';

const ID = 'OP05-106';
const SEVEN = 'OP12-103'; // Seto, {Sky Island}
const deck = (...top: string[]) => [...top, V.c1, V.c2, V.c3, V.c4, V.c5, V.c6];

describe('OP05-106 Shura', () => {
  it('[On Play] takes a {Sky Island} card from the top 5 into the hand; the rest go to the bottom', () => {
    const g = mk({ hand: [ID], deck: deck(V.c7, HOLLY), costArea: { active: 2, rested: 0 } });
    play(g, ID);
    pick(g, [g.find('p1', 'deck', HOLLY)]);
    settle(g);
    expect(hand(g, 'p1')).toEqual([HOLLY]);
    expect(g.zone('p1', 'deck')).toHaveLength(7);
    expect(
      g
        .zone('p1', 'deck')
        .slice(-4)
        .map((c) => c.card),
    ).toContain(V.c7);
  });

  it('only {Sky Island} cards other than [Shura] are candidates, and only among the top 5', () => {
    const g = mk({
      hand: [ID],
      deck: deck(ID, HOLLY, V.c7, V.c6, V.c5, SEVEN),
      costArea: { active: 2, rested: 0 },
    });
    play(g, ID);
    expect(canPick(g, g.find('p1', 'deck', HOLLY))).toBe(true);
    expect(canPick(g, g.find('p1', 'deck', ID))).toBe(false);
    expect(canPick(g, g.find('p1', 'deck', V.c7))).toBe(false);
    expect(canPick(g, g.find('p1', 'deck', SEVEN))).toBe(false); // 6th card
  });

  it('"up to 1": may take nothing', () => {
    const g = mk({ hand: [ID], deck: deck(HOLLY), costArea: { active: 2, rested: 0 } });
    play(g, ID);
    none(g);
    settle(g);
    expect(hand(g, 'p1')).toEqual([]);
  });

  it('[Trigger] plays this card, and its [On Play] then runs (Q&A OP05 Q39 is tested with OP05-098)', () => {
    const g = damageWith(ID, { deck: deck(HOLLY, V.c7) });
    g.act({ type: 'trigger', activate: true });
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([ID]);
    pick(g, [g.find('p1', 'deck', HOLLY)]);
    settle(g);
    expect(hand(g, 'p1')).toEqual([HOLLY]);
  });

  it('declining the [Trigger] adds it to the hand', () => {
    const g = damageWith(ID, { deck: [BLUE] });
    g.act({ type: 'trigger', activate: false });
    expect(hand(g, 'p1')).toEqual([ID]);
  });
});
