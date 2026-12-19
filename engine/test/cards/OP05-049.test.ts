/** OP05-049 Haccha. */
import { describe, expect, it } from 'vitest';
import type { PlayerSpec } from '@optcg/engine';
import {
  at,
  attackLeader,
  canPick,
  cardsIn,
  dec,
  hand,
  mk,
  none,
  pick,
  rested,
  V,
} from './helpers-op05g2.ts';

const ID = 'OP05-049';

describe('OP05-049 Haccha', () => {
  const attack = (don: number, p2chars: PlayerSpec['characters'] = [V.c1, V.c3, V.c4]) => {
    const g = mk(
      { characters: [{ card: ID, don }, V.c3], costArea: { active: 5, rested: 0 } },
      { characters: p2chars },
    );
    attackLeader(g, at(g, 'p1', 'characters', ID));
    return g;
  };

  it("[DON!! x1] [When Attacking]: returns up to 1 Character with a cost of 3 or less to its owner's hand", () => {
    const g = attack(1);
    expect(canPick(g, at(g, 'p2', 'characters', V.c3))).toBe(true);
    expect(canPick(g, at(g, 'p2', 'characters', V.c4))).toBe(false); // cost 4
    pick(g, [at(g, 'p2', 'characters', V.c3)]);
    expect(hand(g, 'p2')).toEqual([V.c3]);
    expect(cardsIn(g, 'p2', 'characters')).toEqual([V.c1, V.c4]);
  });

  it("either player's Character (including a rested one); your own goes to your hand", () => {
    const g = attack(1, [rested(V.c1)]);
    expect(canPick(g, at(g, 'p2', 'characters', V.c1))).toBe(true);
    expect(canPick(g, at(g, 'p1', 'characters', V.c3))).toBe(true);
    pick(g, [at(g, 'p1', 'characters', V.c3)]);
    expect(hand(g, 'p1')).toEqual([V.c3]);
  });

  it('"up to 1": may be skipped', () => {
    const g = attack(1);
    none(g);
    expect(cardsIn(g, 'p2', 'characters')).toHaveLength(3);
    expect(hand(g, 'p2')).toEqual([]);
  });

  it('works with 2 DON!! given (1 or more)', () => {
    const g = attack(2);
    expect(canPick(g, at(g, 'p2', 'characters', V.c1))).toBe(true);
  });

  it('must not fire without a DON!! given', () => {
    const g = attack(0);
    expect(dec(g)?.kind).toBe('block');
    expect(hand(g, 'p2')).toEqual([]);
  });
});
