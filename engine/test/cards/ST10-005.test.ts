/** ST10-005 Jinbe. */
import { describe, expect, it } from 'vitest';
import { dec, none, pick, V } from './helpers.ts';
import { canPick, attackLeader, mk } from './helpers-st1011g1.ts';

const ID = 'ST10-005';

describe('ST10-005 Jinbe', () => {
  it('[DON!! x1] [When Attacking]: gives up to 1 opponent Character -2000 power this turn', () => {
    const g = mk({ characters: [{ card: ID, don: 1 }] }, { characters: [V.c3] });
    attackLeader(g, g.find('p1', 'characters', ID));
    pick(g, [g.find('p2', 'characters', V.c3)]);
    expect(g.power(g.find('p2', 'characters', V.c3))).toBe(3000);
  });

  it('without a DON!! given nothing happens', () => {
    const g = mk({ characters: [ID] }, { characters: [V.c3] });
    attackLeader(g, g.find('p1', 'characters', ID));
    expect(dec(g)?.kind).toBe('block');
    expect(g.power(g.find('p2', 'characters', V.c3))).toBe(5000);
  });

  it('only Characters are candidates (not the Leader), and "up to 1" may be left empty', () => {
    const g = mk({ characters: [{ card: ID, don: 1 }] }, { characters: [V.c3] });
    attackLeader(g, g.find('p1', 'characters', ID));
    expect(canPick(g, g.leader('p2'))).toBe(false);
    none(g);
    expect(g.power(g.find('p2', 'characters', V.c3))).toBe(5000);
  });

  it('the lowering lasts the turn', () => {
    const g = mk({ characters: [{ card: ID, don: 1 }] }, { characters: [V.c3] });
    attackLeader(g, g.find('p1', 'characters', ID));
    pick(g, [g.find('p2', 'characters', V.c3)]);
    expect(g.power(g.find('p2', 'characters', V.c3))).toBe(3000);
    expect(g.card(g.find('p2', 'characters', V.c3)).power).toBe(3000);
  });
});
