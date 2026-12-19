/** EB01-037 Mr. 9. */
import { describe, expect, it } from 'vitest';
import { accept, decline, don, expectDecision, pick, V } from './helpers.ts';
import { attacked, canPick, cardsIn, costMod, finishBattle, ID_LEADER } from './helpers-eb01g2.ts';

const ID = 'EB01-037';
const p1 = { leader: ID_LEADER, characters: [ID], costArea: { active: 3, rested: 0 } };

describe('EB01-037 Mr. 9', () => {
  it("[On Your Opponent's Attack] DON!! -1: K.O.s a Character with cost 2 or less", () => {
    const g = attacked(p1, [V.c4, V.c2, V.c3]);
    accept(g);
    expect(canPick(g, g.find('p2', 'characters', V.c2))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c3))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c2)]);
    expect(cardsIn(g, 'p2', 'characters')).toEqual([V.c4, V.c3]);
    expect(don(g, 'p1').active).toBe(2);
  });

  it('reads the current cost: a cost-3 Character lowered to 2 is a target', () => {
    const g = attacked(p1, [V.c4, V.c3]);
    costMod(g, g.find('p2', 'characters', V.c3), -1, 4);
    accept(g);
    expect(canPick(g, g.find('p2', 'characters', V.c3))).toBe(true);
  });

  it('is optional: declining returns no DON!! and K.O.s nothing', () => {
    const g = attacked(p1, [V.c4, V.c2]);
    decline(g);
    expect(cardsIn(g, 'p2', 'characters')).toEqual([V.c4, V.c2]);
    expect(don(g, 'p1').active).toBe(3);
  });

  it('"up to 1": may pick nothing', () => {
    const g = attacked(p1, [V.c4, V.c2]);
    accept(g);
    g.act({ type: 'done' });
    expect(cardsIn(g, 'p2', 'characters')).toEqual([V.c4, V.c2]);
  });

  it('[Once Per Turn]: not offered for a second attack in the same turn', () => {
    const g = attacked(p1, [V.c4, V.c3, V.c2]);
    accept(g);
    pick(g, [g.find('p2', 'characters', V.c2)]);
    finishBattle(g);
    g.act({ type: 'attack', attacker: g.find('p2', 'characters', V.c3), target: g.leader('p1') });
    expectDecision(g, 'block', 'p1');
  });
});
