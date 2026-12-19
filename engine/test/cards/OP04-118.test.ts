/** OP04-118 Nefeltari Vivi. */
import { describe, expect, it } from 'vitest';
import { V } from './helpers.ts';
import { koByEffect, mk } from './helpers-a09g1.ts';
import { game, PLAIN_BLUE } from './helpers.ts';

const ID = 'OP04-118';
const RED3 = 'OP04-006'; // red, cost 3 (Koza)
const RED1 = 'OP04-004'; // red, cost 1 (Karoo)
const RED7 = 'OP04-014'; // red, cost 8
const rush = (g: ReturnType<typeof mk>, card: string, p: 'p1' | 'p2' = 'p1') =>
  g.card(g.find(p, 'characters', card)).keywords.includes('Rush' as never);

describe('OP04-118 Nefeltari Vivi', () => {
  it('your other red Characters with a cost of 3 or more gain [Rush]', () => {
    const g = mk({ characters: [ID, RED3, RED7] });
    expect(rush(g, RED3)).toBe(true);
    expect(rush(g, RED7)).toBe(true);
  });

  it('not a red Character with a cost of 2 or less, not a non-red Character, not Vivi herself', () => {
    const g = mk({ characters: [ID, RED1, 'OP02-077'] }); // OP02-077 is purple, cost 3
    expect(rush(g, RED1)).toBe(false);
    expect(rush(g, 'OP02-077')).toBe(false);
    expect(rush(g, ID)).toBe(false);
  });

  it("only your Characters, not the opponent's", () => {
    const g = mk({ characters: [ID] }, { characters: [RED3] });
    expect(rush(g, RED3, 'p2')).toBe(false);
  });

  it('QA-OP04 Q59: the cost is the current cost: a Character whose cost falls below 3 loses [Rush]', () => {
    // OP04-020 Issho (with a DON!! given) gives all of the opponent's Characters -1 cost on its owner's turn
    const h = game(
      { leader: 'ST01-001', characters: [ID, RED3] },
      {
        leader: { card: 'OP04-020', don: 1 } as never,
        characters: [V.c1],
        costArea: { active: 3, rested: 0 },
      },
      { turn: 4, activePlayer: 'p2' },
    );
    expect(h.card(h.find('p1', 'characters', RED3)).cost).toBe(2);
    expect(rush(h, RED3)).toBe(false);
    expect(rush(mk({ characters: [ID, RED3] }), RED3)).toBe(true);
  });

  it('a Character played this turn can attack at once; it stops when Vivi leaves', () => {
    const g = mk({ characters: [ID, { card: RED3, playedThisTurn: true }] });
    const koed = g.find('p1', 'characters', RED3);
    expect(g.legal().some((a) => a.type === 'attack' && a.attacker === koed)).toBe(true);
    koByEffect(g, 'p1', ID);
    expect(
      g.legal().some((a) => a.type === 'attack' && a.attacker === g.find('p1', 'characters', RED3)),
    ).toBe(false);
  });
});
