/** OP03-057 Three Thousand Worlds. */
import { describe, expect, it } from 'vitest';
import { none, pick, play, takeDamage, trash, V } from './helpers.ts';
import { canPick, damageGame, mk, RED_LEADER } from './helpers-op03g3.ts';

const ID = 'OP03-057';
const bottom = (g: ReturnType<typeof mk>, p: 'p1' | 'p2') => g.zone(p, 'deck').at(-1)!.card;

describe('OP03-057 Three Thousand Worlds', () => {
  it("[Main] places up to 1 Character with a cost of 5 or less at the bottom of its owner's deck", () => {
    const g = mk({ hand: [ID] }, { characters: [V.c5, V.c6] });
    play(g, ID);
    expect(canPick(g, g.find('p2', 'characters', V.c5))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c6))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c5)]);
    expect(bottom(g, 'p2')).toBe(V.c5);
    expect(g.zone('p2', 'characters').map((c) => c.card)).toEqual([V.c6]);
    expect(trash(g, 'p1')).toEqual([ID]);
  });

  it('your own Character may be chosen', () => {
    const g = mk({ hand: [ID], characters: [V.c3] });
    play(g, ID);
    pick(g, [g.find('p1', 'characters', V.c3)]);
    expect(bottom(g, 'p1')).toBe(V.c3);
  });

  it('"up to 1": may place nothing', () => {
    const g = mk({ hand: [ID] }, { characters: [V.c5] });
    play(g, ID);
    none(g);
    expect(g.zone('p2', 'characters')).toHaveLength(1);
  });

  it('[Trigger] places a Character with a cost of 3 or less; a cost-4 one is not a candidate', () => {
    const g = damageGame(ID, { leader: RED_LEADER }, { characters: [V.c4, V.c3] });
    g.act({ type: 'trigger', activate: true });
    expect(canPick(g, g.find('p2', 'characters', V.c4))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c3)]);
    expect(bottom(g, 'p2')).toBe(V.c3);
    takeDamage(g);
  });
});
