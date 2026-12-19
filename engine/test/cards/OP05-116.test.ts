/** OP05-116 Hino Bird Zap: [Main] K.O. up to 1 opposing Character with a cost equal to or less than the number of your opponent's Life cards. [Trigger] activate this card's [Main] effect. */
import { describe, expect, it } from 'vitest';
import { BLUE, none, pick, play, times, PURPLE, V } from './helpers.ts';
import { canPick, mk } from './helpers-a09g1.ts';
import { damageWith } from './helpers-kalgara.ts';

const ID = 'OP05-116';

describe('OP05-116 Hino Bird Zap', () => {
  const start = (life: number) =>
    mk(
      { hand: [ID], costArea: { active: 2, rested: 0 } },
      { characters: [V.c1, V.c3, V.c4], life: times(life, PURPLE) },
    );

  it("[Main] K.O.s a Character with cost up to the opponent's Life count", () => {
    const g = start(3);
    play(g, ID);
    expect(canPick(g, g.find('p2', 'characters', V.c4))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c3)]);
    expect(g.zone('p2', 'characters').map((c) => c.card)).toEqual([V.c1, V.c4]);
  });

  it('[Main] with 1 Life only cost 1 or less is a candidate', () => {
    const g = start(1);
    play(g, ID);
    expect(canPick(g, g.find('p2', 'characters', V.c3))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c1)]);
    expect(g.zone('p2', 'characters')).toHaveLength(2);
  });

  it('"up to 1": may K.O. nobody', () => {
    const g = start(3);
    play(g, ID);
    none(g);
    expect(g.zone('p2', 'characters')).toHaveLength(3);
  });

  it('[Trigger] activates the [Main] effect: K.O. by their Life count (after the damage)', () => {
    // p1 (the defender) has 1 Life left after the hit; the K.O. reads the attacker's owner's Life.
    const g = damageWith(
      ID,
      { deck: [BLUE] },
      { characters: [V.c7, V.c1, V.c3], life: times(2, PURPLE) },
    );
    g.act({ type: 'trigger', activate: true });
    expect(canPick(g, g.find('p2', 'characters', V.c3))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c1)]);
    expect(g.zone('p2', 'characters').map((c) => c.card)).toEqual([V.c7, V.c3]);
  });
});
