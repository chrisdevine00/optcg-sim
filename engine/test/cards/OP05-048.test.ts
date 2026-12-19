/** OP05-048 Bastille. */
import { describe, expect, it } from 'vitest';
import type { PlayerSpec } from '@optcg/engine';
import {
  at,
  attackLeader,
  canPick,
  cardsIn,
  dec,
  mk,
  none,
  pick,
  rested,
  V,
} from './helpers-op05g2.ts';

const ID = 'OP05-048';

describe('OP05-048 Bastille', () => {
  const attack = (don: number, p2chars: PlayerSpec['characters'] = [V.c1, V.c2, V.c3]) => {
    const g = mk(
      { characters: [{ card: ID, don }, V.c2], costArea: { active: 5, rested: 0 } },
      { characters: p2chars },
    );
    attackLeader(g, at(g, 'p1', 'characters', ID));
    return g;
  };

  it("[DON!! x1] [When Attacking]: places up to 1 Character with a cost of 2 or less at the bottom of its owner's deck", () => {
    const g = attack(1);
    expect(canPick(g, at(g, 'p2', 'characters', V.c1))).toBe(true);
    expect(canPick(g, at(g, 'p2', 'characters', V.c2))).toBe(true);
    expect(canPick(g, at(g, 'p2', 'characters', V.c3))).toBe(false); // cost 3
    pick(g, [at(g, 'p2', 'characters', V.c2)]);
    const deck = cardsIn(g, 'p2', 'deck');
    expect(deck).toHaveLength(11);
    expect(deck[deck.length - 1]).toBe(V.c2);
    expect(cardsIn(g, 'p2', 'characters')).toEqual([V.c1, V.c3]);
  });

  it("either player's Character: your own cost-2 Character goes to the bottom of your deck; rested ones too", () => {
    const g = attack(1, [rested(V.c1)]);
    expect(canPick(g, at(g, 'p1', 'characters', V.c2))).toBe(true);
    expect(canPick(g, at(g, 'p2', 'characters', V.c1))).toBe(true);
    expect(canPick(g, g.leader('p2'))).toBe(false);
    pick(g, [at(g, 'p1', 'characters', V.c2)]);
    const deck = cardsIn(g, 'p1', 'deck');
    expect(deck[deck.length - 1]).toBe(V.c2);
  });

  it('works with more than 1 DON!! given (1 or more)', () => {
    const g = attack(2);
    expect(canPick(g, at(g, 'p2', 'characters', V.c1))).toBe(true);
  });

  it('"up to 1": may be skipped', () => {
    const g = attack(1);
    none(g);
    expect(cardsIn(g, 'p2', 'characters')).toHaveLength(3);
  });

  it('must not fire without a DON!! given', () => {
    const g = attack(0);
    expect(dec(g)?.kind).toBe('block');
    expect(cardsIn(g, 'p2', 'characters')).toHaveLength(3);
  });
});
