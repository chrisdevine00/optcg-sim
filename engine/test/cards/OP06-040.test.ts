/** OP06-040 Shark Arrows. */
import { describe, expect, it } from 'vitest';
import { expectDecision, none, pick, play, V } from './helpers.ts';
import { canPick, damageGame, mk, RED_LEADER } from './helpers-op06g2.ts';

const ID = 'OP06-040';
const R = (card: string) => ({ card, rested: true });

describe('OP06-040 Shark Arrows', () => {
  const opp = () => ({ characters: [R(V.c1), R(V.c2), R(V.c3), R(V.c4), V.c1] });

  it('[Main] K.O.s up to 2 rested opponent Characters with a cost of 3 or less', () => {
    const g = mk({ hand: [ID] }, opp());
    play(g, ID);
    expectDecision(g, 'choose', 'p1');
    expect(canPick(g, g.find('p2', 'characters', V.c4))).toBe(false);
    expect(canPick(g, g.find('p2', 'characters', V.c1, 1))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c3), g.find('p2', 'characters', V.c2)]);
    expect(g.zone('p2', 'characters').map((c) => c.card)).toEqual([V.c1, V.c4, V.c1]);
  });

  it('may K.O. only 1, or none', () => {
    const g = mk({ hand: [ID] }, opp());
    play(g, ID);
    pick(g, [g.find('p2', 'characters', V.c1)]);
    expect(g.zone('p2', 'characters')).toHaveLength(4);
    const h = mk({ hand: [ID] }, opp());
    play(h, ID);
    none(h);
    expect(h.zone('p2', 'characters')).toHaveLength(5);
  });

  it('cannot reach an active Character', () => {
    const g = mk({ hand: [ID] }, { characters: [V.c1, V.c2] });
    play(g, ID);
    expectDecision(g, 'main', 'p1');
    expect(g.zone('p2', 'characters')).toHaveLength(2);
  });

  it("[Trigger] activates this card's [Main] effect", () => {
    const g = damageGame(ID, { leader: RED_LEADER }, { characters: [R(V.c2), R(V.c3)] });
    g.act({ type: 'trigger', activate: true });
    pick(g, [g.find('p2', 'characters', V.c2), g.find('p2', 'characters', V.c3)]);
    expect(g.zone('p2', 'characters').map((c) => c.card)).toEqual([V.c7]);
  });
});
