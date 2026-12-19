/** OP07-117 Egghead. */
import { describe, expect, it } from 'vitest';
import { expectDecision, none, pick, V } from './helpers.ts';
import { canPick, damageWith, EGG, ids, mk, rested, times } from './helpers-op07g4.ts';

const ID = 'OP07-117';
const isRested = (g: ReturnType<typeof mk>, card: string) =>
  g.card(g.find('p1', 'characters', card)).rested;

const endTurn = (p1: object = {}) => {
  const g = mk({
    stage: ID,
    life: times(3, V.c1),
    characters: [rested(EGG.c4), rested(EGG.c5)],
    ...p1,
  });
  g.act({ type: 'endTurn' });
  return g;
};

describe('OP07-117 Egghead', () => {
  it('[End of Your Turn]: with 3 or less Life cards, sets up to 1 of your {Egghead} Characters with cost 5 or less as active', () => {
    const g = endTurn();
    expectDecision(g, 'choose', 'p1');
    pick(g, [g.find('p1', 'characters', EGG.c5)]);
    expect(isRested(g, EGG.c5)).toBe(false);
    expect(isRested(g, EGG.c4)).toBe(true); // only 1
  });

  it('boundary: with 4 Life cards nothing is set active', () => {
    const g = endTurn({ life: times(4, V.c1) });
    expect(isRested(g, EGG.c4)).toBe(true);
    expect(isRested(g, EGG.c5)).toBe(true);
    expect(g.decider).toBe('p2');
  });

  it('cost 6 and non-{Egghead} Characters are not candidates', () => {
    const g = endTurn({ characters: [rested(EGG.c6), rested(V.c3), rested(EGG.c1)] });
    expect(canPick(g, g.find('p1', 'characters', EGG.c1))).toBe(true);
    expect(canPick(g, g.find('p1', 'characters', EGG.c6))).toBe(false);
    expect(canPick(g, g.find('p1', 'characters', V.c3))).toBe(false);
    pick(g, [g.find('p1', 'characters', EGG.c1)]);
    expect(isRested(g, EGG.c1)).toBe(false);
  });

  it('"up to 1": may set nothing', () => {
    const g = endTurn();
    none(g);
    expect(isRested(g, EGG.c4)).toBe(true);
  });

  it("does not fire at the end of the opponent's turn", () => {
    const g = endTurn({ characters: [] });
    expect(g.decider).toBe('p2');
  });

  it('[Trigger]: plays this card (as a Stage)', () => {
    const g = damageWith(ID, {});
    g.act({ type: 'trigger', activate: true });
    expect(ids(g, 'p1', 'stage')).toEqual([ID]);
  });
});
