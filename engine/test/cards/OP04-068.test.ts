/** OP04-068 Yokozuna. */
import { describe, expect, it } from 'vitest';
import { accept, decline, don, expectDecision, pick, V } from './helpers.ts';
import { canPick, ids, oppAttack, WS_LEADER } from './helpers-op04g3.ts';

const ID = 'OP04-068';
const attacked = (p2chars: string[] = [V.c7, V.c2, V.c3]) =>
  oppAttack({ leader: WS_LEADER, characters: [ID], costArea: { active: 3, rested: 0 } }, p2chars);

describe('OP04-068 Yokozuna', () => {
  it('has [Blocker]', () => {
    const g = attacked();
    expect(g.card(g.find('p1', 'characters', ID)).keywords).toContain('Blocker');
  });

  it("[On Your Opponent's Attack] DON!! −1: returns an opponent Character with a cost of 2 or less to its owner's hand", () => {
    const g = attacked();
    expectDecision(g, 'optional', 'p1');
    accept(g);
    expectDecision(g, 'choose', 'p1');
    expect(canPick(g, g.find('p2', 'characters', V.c3))).toBe(false);
    expect(canPick(g, g.find('p2', 'characters', V.c7))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c2)]);
    expect(ids(g, 'p2', 'hand')).toEqual([V.c2]);
    expect(ids(g, 'p2', 'characters').sort()).toEqual([V.c7, V.c3].sort());
    expect(don(g, 'p1')).toMatchObject({ active: 2, deck: 8 });
  });

  it('declining pays no DON!! and returns nothing', () => {
    const g = attacked();
    decline(g);
    expect(don(g, 'p1')).toMatchObject({ active: 3, deck: 7 });
    expect(ids(g, 'p2', 'characters')).toHaveLength(3);
  });

  it('with no opponent Character of cost 2 or less the DON!! is still paid and nothing is returned', () => {
    const g = attacked([V.c7, V.c3]);
    accept(g);
    expect(don(g, 'p1')).toMatchObject({ active: 2, deck: 8 });
    expect(ids(g, 'p2', 'characters')).toHaveLength(2);
  });

  it('the attacking Character (cost 7) is not a candidate', () => {
    const g = attacked([V.c7]);
    accept(g);
    expect(ids(g, 'p2', 'characters')).toEqual([V.c7]);
  });
});
