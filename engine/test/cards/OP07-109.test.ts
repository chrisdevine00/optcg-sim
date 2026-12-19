/** OP07-109 Monkey.D.Luffy. */
import { describe, expect, it } from 'vitest';
import { expectDecision, hand, none, pick, trash, V } from './helpers.ts';
import { activate, canPick, ids, mk, offeredAb, times, triggerWith } from './helpers-op07g4.ts';

const ID = 'OP07-109';
const deck = [V.c2, V.c3];

const start = (p1: object = {}, p2: object = {}) => {
  const g = mk(
    { characters: [ID], life: times(2, V.c1), deck, ...p1 },
    { characters: [V.c3, V.c4], ...p2 },
  );
  activate(g, g.find('p1', 'characters', ID), 'activate');
  return g;
};

describe('OP07-109 Monkey.D.Luffy', () => {
  it("[Activate: Main] trash this Character: with 2 or less Life cards, K.O. up to 1 of the opponent's Characters with cost 4 or less, then draw 1", () => {
    const g = start();
    expect(ids(g, 'p1', 'characters')).toEqual([]); // the cost: Luffy is trashed
    expect(trash(g, 'p1')).toEqual([ID]);
    expectDecision(g, 'choose', 'p1');
    expect(canPick(g, g.find('p2', 'characters', V.c4))).toBe(true);
    pick(g, [g.find('p2', 'characters', V.c4)]);
    expect(ids(g, 'p2', 'trash')).toEqual([V.c4]);
    expect(hand(g, 'p1')).toEqual([V.c2]);
  });

  it('boundary: cost 5 is not a candidate', () => {
    const g = start({}, { characters: [V.c5, V.c4] });
    expect(canPick(g, g.find('p2', 'characters', V.c5))).toBe(false);
    expect(canPick(g, g.find('p2', 'characters', V.c4))).toBe(true);
  });

  it('with 3 Life cards the cost is paid but nothing happens, not even the draw (R10)', () => {
    const g = start({ life: times(3, V.c1) });
    expect(trash(g, 'p1')).toEqual([ID]);
    expectDecision(g, 'main', 'p1');
    expect(ids(g, 'p2', 'characters')).toHaveLength(2);
    expect(hand(g, 'p1')).toEqual([]);
  });

  it('"up to 1": with no K.O. the card is still drawn', () => {
    const g = start();
    none(g);
    expect(ids(g, 'p2', 'characters')).toHaveLength(2);
    expect(hand(g, 'p1')).toEqual([V.c2]);
  });

  it('with no Character of cost 4 or less nothing is asked and the card is drawn', () => {
    const g = start({}, { characters: [V.c5] });
    expect(hand(g, 'p1')).toEqual([V.c2]);
  });

  it('is offered with 3 Life cards too (the condition is after the colon, an effect condition)', () => {
    const g = mk({ characters: [ID], life: times(3, V.c1), deck });
    expect(offeredAb(g, g.find('p1', 'characters', ID), 'activate')).toBe(true);
  });

  it("[Trigger]: K.O.s up to 1 of the opponent's Characters with cost 4 or less (no Life condition, no draw)", () => {
    const g = triggerWith(ID, { life: [ID, V.c1, V.c1, V.c1], deck }, { characters: [V.c4] });
    g.act({ type: 'trigger', activate: true });
    expect(canPick(g, g.find('p2', 'characters', V.c4))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c7))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c4)]);
    expect(ids(g, 'p2', 'trash')).toEqual([V.c4]);
    expect(hand(g, 'p1')).toEqual([]);
    expect(trash(g, 'p1')).toEqual([ID]);
  });
});
