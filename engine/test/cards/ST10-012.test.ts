/** ST10-012 Bepo. */
import { describe, expect, it } from 'vitest';
import { addMost, dec, don, play, V } from './helpers.ts';
import { attackLeader, mk } from './helpers-st1011g1.ts';

const ID = 'ST10-012';
const opp = (n: number) => ({ costArea: { active: n, rested: 0 } });

describe('ST10-012 Bepo', () => {
  it('[On Play]: if the opponent has more DON!! on their field than you, add up to 1 DON!! and rest it', () => {
    const g = mk({ hand: [ID], costArea: { active: 5, rested: 0 } }, opp(6));
    play(g, ID);
    addMost(g);
    expect(don(g, 'p1')).toMatchObject({ active: 1, rested: 5, deck: 4 });
  });

  it('with the same number of DON!! nothing is added', () => {
    const g = mk({ hand: [ID], costArea: { active: 5, rested: 0 } }, opp(5));
    play(g, ID);
    expect(dec(g)?.kind).toBe('main');
    expect(don(g, 'p1').deck).toBe(5);
  });

  it('with fewer DON!! than you nothing is added', () => {
    const g = mk({ hand: [ID], costArea: { active: 5, rested: 0 } }, opp(2));
    play(g, ID);
    expect(don(g, 'p1').deck).toBe(5);
  });

  it('[When Attacking]: the same check, and it adds the DON!! rested', () => {
    const g = mk({ characters: [ID], costArea: { active: 3, rested: 0 } }, opp(5));
    attackLeader(g, g.find('p1', 'characters', ID));
    addMost(g);
    expect(don(g, 'p1')).toMatchObject({ active: 3, rested: 1 });
  });

  it('R4: DON!! given to the opponent Characters count as on their field', () => {
    const g = mk(
      { characters: [ID], costArea: { active: 3, rested: 0 } },
      { costArea: { active: 1, rested: 0 }, characters: [{ card: V.c1, don: 2 }] },
    );
    attackLeader(g, g.find('p1', 'characters', ID));
    // 1 + 2 given = 3: equal, so nothing is added.
    expect(don(g, 'p1').rested).toBe(0);
    const h = mk(
      { characters: [ID], costArea: { active: 3, rested: 0 } },
      { costArea: { active: 2, rested: 0 }, characters: [{ card: V.c1, don: 2 }] },
    );
    attackLeader(h, h.find('p1', 'characters', ID));
    addMost(h);
    expect(don(h, 'p1').rested).toBe(1);
  });
});
