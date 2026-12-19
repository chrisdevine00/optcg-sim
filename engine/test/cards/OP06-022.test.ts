/** OP06-022 Yamato (Leader). */
import { describe, expect, it } from 'vitest';
import { dec, don, option, pick, V } from './helpers.ts';
import { activate, canPick, mk, offeredAb } from './helpers-a09g1.ts';

const ID = 'OP06-022';
const AB = 'activate';
const CA = { active: 5, rested: 3 };

describe('OP06-022 Yamato', () => {
  it('has [Double Attack]', () => {
    const g = mk({ leader: ID });
    expect(g.card(g.leader('p1')).keywords).toContain('Double Attack');
  });

  it("[Activate: Main] with 3 or less Life in the opponent's Life: give up to 2 rested DON!! to 1 of your Characters", () => {
    const g = mk({ leader: ID, characters: [V.c1, V.c2], costArea: CA });
    activate(g, g.leader('p1'), AB);
    expect(dec(g)?.prompt).toContain('how many rested DON!! cards will you give (up to 2)');
    option(g, '2');
    pick(g, [g.find('p1', 'characters', V.c1)]);
    expect(don(g, 'p1').given).toBe(2);
    expect(g.power(g.find('p1', 'characters', V.c1))).toBe(5000);
    expect(don(g, 'p1').rested).toBe(1);
  });

  it('the receiver is a Character: the Leader is not offered', () => {
    const g = mk({ leader: ID, characters: [V.c1, V.c2], costArea: CA });
    activate(g, g.leader('p1'), AB);
    option(g, '2');
    expect(canPick(g, g.leader('p1'))).toBe(false);
    expect(canPick(g, g.find('p1', 'characters', V.c1))).toBe(true);
  });

  it("with 4 or more Life in the opponent's Life it does nothing (the ability is used and Once Per Turn is spent)", () => {
    const g = mk(
      { leader: ID, characters: [V.c1], costArea: CA },
      { life: [V.c1, V.c1, V.c1, V.c1] },
    );
    activate(g, g.leader('p1'), AB);
    expect(don(g, 'p1').given).toBe(0);
    expect(offeredAb(g, g.leader('p1'), AB)).toBe(false);
  });

  it('Once Per Turn, and with no Character nothing can be given', () => {
    const g = mk({ leader: ID, costArea: CA });
    activate(g, g.leader('p1'), AB);
    expect(don(g, 'p1').given).toBe(0);
    expect(offeredAb(g, g.leader('p1'), AB)).toBe(false);
  });
});
