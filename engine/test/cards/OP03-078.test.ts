/** OP03-078 Issho. */
import { describe, expect, it } from 'vitest';
import { expectDecision, play } from './helpers.ts';
import { cardsIn, mk, V } from './helpers-op03g4.ts';

const ID = 'OP03-078';
const HAND6 = [V.c1, V.c2, V.c3, V.c4, V.c5, V.c6];
const cost = (g: ReturnType<typeof mk>, card: string) =>
  g.card(g.find('p2', 'characters', card)).cost;

describe('OP03-078 Issho', () => {
  it('[DON!! x1] [Your Turn]: gives all opponent Characters -3 cost', () => {
    const g = mk(
      { characters: [{ card: ID, don: 1 }], costArea: { active: 9, rested: 0 } },
      { characters: [V.c5, V.c4] },
    );
    expect(cost(g, V.c5)).toBe(2);
    expect(cost(g, V.c4)).toBe(1);
  });

  it("needs a DON!! given and your own turn: without it, or on the opponent's turn, costs are normal", () => {
    const g = mk({ characters: [ID] }, { characters: [V.c5] });
    expect(cost(g, V.c5)).toBe(5);
    const h = mk(
      { characters: [{ card: ID, don: 1 }], costArea: { active: 9, rested: 0 } },
      { characters: [V.c5] },
    );
    h.act({ type: 'endTurn' });
    expect(cost(h, V.c5)).toBe(5);
  });

  it("[On Play] with 6 cards in the opponent's hand, 2 are trashed (chosen by you, face-down: no decision)", () => {
    const g = mk({ hand: [ID] }, { hand: HAND6 });
    play(g, ID);
    expectDecision(g, 'main', 'p1');
    expect(g.zone('p2', 'hand')).toHaveLength(4);
    expect(cardsIn(g, 'p2', 'trash')).toHaveLength(2);
  });

  // QA-OP03 Q33: the activating player chooses the 2 cards from the face-down hand. The engine
  // trashes the last 2 without asking (engine gap; the review decides the fix).
  it.fails('QA-OP03 Q33 gap: the player who activated [On Play] chooses 2 face-down cards', () => {
    const g = mk({ hand: [ID] }, { hand: HAND6 });
    play(g, ID);
    expectDecision(g, 'choose', 'p1');
  });

  it("with 5 cards in the opponent's hand nothing is trashed", () => {
    const g = mk({ hand: [ID] }, { hand: HAND6.slice(0, 5) });
    play(g, ID);
    expect(g.zone('p2', 'hand')).toHaveLength(5);
    expect(cardsIn(g, 'p2', 'trash')).toEqual([]);
  });

  it('[On Play] needs no DON!! given, and takes 2 from a bigger hand', () => {
    const g = mk({ hand: [ID] }, { hand: [...HAND6, V.c7] });
    play(g, ID);
    expect(g.zone('p2', 'hand')).toHaveLength(5);
    expect(g.zone('p1', 'trash')).toHaveLength(0);
  });
});
