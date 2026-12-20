/**
 * P-010 Kaido (Purple Character, cost 8, 9000, no Counter, <Special>, {Animal Kingdom Pirates}/{The Four Emperors}).
 * "[End of Your Turn] Add 1 DON!! card from your DON!! deck and set it as active."
 */
import { queries } from '@optcg/engine';
import { describe, expect, it } from 'vitest';
import { act, drive, LD, mine, theirs } from './helpers-st0109-ind-g6.ts';

const K = 'P-010';
type G = ReturnType<typeof mine>;
const don = (g: G, p: 'p1' | 'p2') => queries.don(g.state, p);

describe('P-010 Kaido', () => {
  it('at the end of my turn I gain 1 active DON!! from the DON!! deck', () => {
    const g = mine(
      { leader: LD.luffy, characters: [K], costArea: { active: 3, rested: 2 } },
      { leader: LD.luffy },
    );
    const before = don(g, 'p1');
    act(g, { type: 'endTurn' });
    const after = don(g, 'p1');
    expect(after.active).toBe(before.active + 1);
    expect(after.rested).toBe(before.rested);
    expect(after.deck).toBe(before.deck - 1);
  });

  it('the new DON!! card is active even when all my other DON!! are rested', () => {
    const g = mine(
      { leader: LD.luffy, characters: [K], costArea: { active: 0, rested: 4 } },
      { leader: LD.luffy },
    );
    act(g, { type: 'endTurn' });
    expect(don(g, 'p1').active).toBe(1);
    expect(don(g, 'p1').rested).toBe(4);
  });

  it('with no DON!! left in the DON!! deck nothing is added', () => {
    const g = mine(
      { leader: LD.luffy, characters: [K], costArea: { active: 10, rested: 0 } },
      { leader: LD.luffy },
    );
    act(g, { type: 'endTurn' });
    expect(don(g, 'p1').active).toBe(10);
    expect(don(g, 'p1').deck).toBe(0);
  });

  it('it does not fire at the end of the OPPONENT turn', () => {
    const g = theirs(
      { leader: LD.luffy, characters: [K], costArea: { active: 3, rested: 0 } },
      { leader: LD.luffy },
    );
    const before = don(g, 'p1');
    act(g, { type: 'endTurn' });
    // p1's own turn then starts and adds its 2 normal DON!!; Kaido adds nothing more.
    expect(don(g, 'p1').active).toBe(before.active + 2);
    expect(don(g, 'p1').deck).toBe(before.deck - 2);
  });

  it('without Kaido on the field no DON!! is added', () => {
    const g = mine({ leader: LD.luffy, costArea: { active: 3, rested: 0 } }, { leader: LD.luffy });
    const before = don(g, 'p1');
    act(g, { type: 'endTurn' });
    expect(don(g, 'p1').active).toBe(before.active);
  });

  it('two copies each add 1 DON!!', () => {
    const g = mine(
      { leader: LD.luffy, characters: [K, K], costArea: { active: 3, rested: 0 } },
      { leader: LD.luffy },
    );
    act(g, { type: 'endTurn' });
    drive(g, 'p1');
    expect(don(g, 'p1').active).toBe(5);
  });

  it('with only 1 DON!! left in the DON!! deck only 1 is added, even with two copies', () => {
    const g = mine(
      { leader: LD.luffy, characters: [K, K], costArea: { active: 9, rested: 0 } },
      { leader: LD.luffy },
    );
    act(g, { type: 'endTurn' });
    drive(g, 'p1');
    expect(don(g, 'p1').active).toBe(10);
  });

  it('it is a 9000 power cost 8 Character', () => {
    const g = mine({ leader: LD.luffy, characters: [K] });
    const c = g.card(g.find('p1', 'characters', K));
    expect(c.power).toBe(9000);
    expect(c.cost).toBe(8);
  });
});
