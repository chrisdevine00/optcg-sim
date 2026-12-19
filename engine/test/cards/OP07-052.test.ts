/** OP07-052 Boa Marigold. */
import { describe, expect, it } from 'vitest';
import { expectDecision, none, pick, play } from './helpers.ts';
import { AMAZON, canPick, ids, KUJA, mk, V } from './helpers-op07g3.ts';

const ID = 'OP07-052';

describe('OP07-052 Boa Marigold', () => {
  it("[On Play] with 2 or more {Amazon Lily}/{Kuja Pirates} Characters: places up to 1 Character (either player's) with a cost of 2 or less at the bottom of its owner's deck", () => {
    const g = mk({ hand: [ID], characters: [KUJA, V.c2, V.c3] }, { characters: [V.c2, V.c3] });
    play(g, ID);
    expectDecision(g, 'choose', 'p1');
    expect(canPick(g, g.find('p1', 'characters', V.c2))).toBe(true);
    expect(canPick(g, g.find('p1', 'characters', V.c3))).toBe(false);
    expect(canPick(g, g.find('p2', 'characters', V.c3))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c2)]);
    expect(ids(g, 'p2', 'characters')).toEqual([V.c3]);
    expect(g.zone('p2', 'deck').at(-1)!.card).toBe(V.c2);
  });

  it('an own Character may be placed too, and a cost 1 Character is allowed', () => {
    const g = mk({ hand: [ID], characters: [AMAZON, V.c1] });
    play(g, ID);
    pick(g, [g.find('p1', 'characters', V.c1)]);
    expect(g.zone('p1', 'deck').at(-1)!.card).toBe(V.c1);
  });

  it('alone (Marigold counts herself) nothing is asked', () => {
    const g = mk({ hand: [ID] }, { characters: [V.c2] });
    play(g, ID);
    expectDecision(g, 'main', 'p1');
    expect(ids(g, 'p2', 'characters')).toEqual([V.c2]);
  });

  it('"up to 1": may place nothing', () => {
    const g = mk({ hand: [ID], characters: [AMAZON] }, { characters: [V.c2] });
    play(g, ID);
    none(g);
    expect(ids(g, 'p2', 'characters')).toEqual([V.c2]);
  });
});
