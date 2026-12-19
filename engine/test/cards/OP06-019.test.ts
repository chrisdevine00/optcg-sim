/** OP06-019 Blue Dragon Seal Water Stream. */
import { describe, expect, it } from 'vitest';
import { expectDecision, none, pick, play, trash, V } from './helpers.ts';
import { boost, canPick, mk } from './helpers-a09g1.ts';
import { damageGame } from './helpers-hancock-rosi.ts';

const ID = 'OP06-019';

describe('OP06-019 Blue Dragon Seal Water Stream', () => {
  it('[Main]: K.O. up to 1 opponent Character with 5000 power or less', () => {
    const g = mk({ hand: [ID] }, { characters: [V.c3, V.c4] });
    play(g, ID);
    expectDecision(g, 'choose', 'p1');
    expect(canPick(g, g.find('p2', 'characters', V.c3))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c4))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c3)]);
    expect(g.zone('p2', 'trash').map((c) => c.card)).toEqual([V.c3]);
    expect(trash(g, 'p1')).toEqual([ID]);
  });

  it('"up to 1": may choose nobody', () => {
    const g = mk({ hand: [ID] }, { characters: [V.c3] });
    play(g, ID);
    none(g);
    expect(g.zone('p2', 'characters')).toHaveLength(1);
  });

  it('only opponent Characters are targets', () => {
    const g = mk({ hand: [ID], characters: [V.c1] }, { characters: [V.c1] });
    play(g, ID);
    expect(canPick(g, g.leader('p2'))).toBe(false);
    expect(canPick(g, g.find('p1', 'characters', V.c1))).toBe(false);
  });

  it('a boosted Character above 5000 power is not offered (current power)', () => {
    const g = mk({ hand: [ID] }, { characters: [V.c3] });
    boost(g, g.find('p2', 'characters', V.c3), 1000, 3);
    play(g, ID);
    expect(canPick(g, g.find('p2', 'characters', V.c3))).toBe(false);
  });

  it('[Trigger]: K.O. up to 1 opponent Character with 4000 power or less (5000 is too high)', () => {
    const g = damageGame(ID, { leader: 'ST01-001' }, { characters: [V.c2, V.c3] });
    g.act({ type: 'trigger', activate: true });
    expect(canPick(g, g.find('p2', 'characters', V.c2))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c3))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c2)]);
    expect(g.zone('p2', 'trash').map((c) => c.card)).toContain(V.c2);
  });
});
